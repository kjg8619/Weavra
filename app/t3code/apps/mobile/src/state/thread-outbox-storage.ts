import { EnvironmentId, MessageId, ThreadId } from "@t3tools/contracts";
import * as Schema from "effect/Schema";

import { writeFileAtomically } from "../lib/atomic-file";
import {
  decodeQueuedThreadMessage,
  encodeQueuedThreadMessage,
  type QueuedThreadMessage,
} from "./thread-outbox-model";

const THREAD_OUTBOX_DIRECTORY = "thread-outbox";

const inFlightWrites = new Set<Promise<void>>();

function trackInFlightWrite(operation: Promise<void>): Promise<void> {
  inFlightWrites.add(operation);
  void operation.catch(() => undefined).finally(() => inFlightWrites.delete(operation));
  return operation;
}

/** Waits for in-flight writes before app-update restart. */
export async function flushThreadOutboxWrites(): Promise<void> {
  while (inFlightWrites.size > 0) {
    await Promise.allSettled(inFlightWrites);
  }
}

export class ThreadOutboxStorageError extends Schema.TaggedError<ThreadOutboxStorageError>()(
  "ThreadOutboxStorageError",
  {
    operation: Schema.Literals(["load", "read-message", "write", "remove"]),
    environmentId: Schema.NullOr(EnvironmentId),
    threadId: Schema.NullOr(ThreadId),
    messageId: Schema.NullOr(MessageId),
    fileName: Schema.NullOr(Schema.String),
    cause: Schema.Defect(),
  },
) {
  override get message(): string {
    return `Thread outbox storage operation ${this.operation} failed for environment ${this.environmentId ?? "unknown"}, thread ${this.threadId ?? "unknown"}, message ${this.messageId ?? "unknown"}, file ${this.fileName ?? "unknown"}.`;
  }
}

export interface ThreadOutboxLoadResult {
  readonly messages: ReadonlyArray<QueuedThreadMessage>;
  readonly errors: ReadonlyArray<ThreadOutboxStorageError>;
}

export interface ThreadOutboxStorage {
  readonly load: () => Promise<ThreadOutboxLoadResult>;
  readonly write: (message: QueuedThreadMessage) => Promise<void>;
  readonly remove: (message: QueuedThreadMessage) => Promise<void>;
}

function messageFileName(messageId: MessageId): string {
  return `${encodeURIComponent(messageId)}.json`;
}

function hasLegacyDeliveryAuthority(value: unknown): boolean {
  if (typeof value !== "object" || value === null) return false;
  return (
    ("schemaVersion" in value && (value.schemaVersion === 5 || value.schemaVersion === 6)) ||
    "storageIdentity" in value ||
    "delivery" in value
  );
}

const isLegacyScopedFile = (name: string): boolean => /^scoped-[a-f0-9]{64}\.json$/.test(name);

async function legacyScopedFileName(
  message: Pick<QueuedThreadMessage, "environmentId" | "threadId" | "messageId">,
): Promise<string> {
  const { CryptoDigestAlgorithm, digestStringAsync } = await import("expo-crypto");
  const identity = JSON.stringify([message.environmentId, message.threadId, message.messageId]);
  return `scoped-${await digestStringAsync(CryptoDigestAlgorithm.SHA256, identity)}.json`;
}

async function getOutboxDirectory() {
  const { Directory, Paths } = await import("expo-file-system");
  const directory = new Directory(Paths.document, THREAD_OUTBOX_DIRECTORY);
  directory.create({ idempotent: true, intermediates: true });
  return directory;
}

async function getMessageFile(messageId: MessageId) {
  const { File } = await import("expo-file-system");
  return new File(await getOutboxDirectory(), messageFileName(messageId));
}

export const expoThreadOutboxStorage: ThreadOutboxStorage = {
  load: async () => {
    const messages: QueuedThreadMessage[] = [];
    const errors: ThreadOutboxStorageError[] = [];
    try {
      const { File } = await import("expo-file-system");
      const directory = await getOutboxDirectory();
      const entries = directory.list();
      const scopedNames = new Set(
        entries
          .filter((entry) => entry instanceof File && isLegacyScopedFile(entry.name))
          .map((entry) => entry.name),
      );

      for (const entry of entries) {
        if (!(entry instanceof File) || !entry.name.endsWith(".json")) {
          continue;
        }
        try {
          const value: unknown = JSON.parse(await entry.text());
          if (hasLegacyDeliveryAuthority(value) || isLegacyScopedFile(entry.name)) {
            // Report an incomplete inventory so attachment cleanup does not run. The legacy
            // record must stay intact: decoding it as a draft could replay an uncertain send.
            throw new Error(
              "Legacy Weavra send retained for review; automatic replay is disabled.",
            );
          }
          const message = decodeQueuedThreadMessage(value);
          if (entry.name !== messageFileName(message.messageId)) {
            throw new Error("Outbox filename does not match its stored message ID.");
          }
          // A retained scoped record supersedes a stale unscoped copy even if the newer file
          // could not be decoded.
          if (scopedNames.size > 0 && scopedNames.has(await legacyScopedFileName(message)))
            continue;
          messages.push(message);
        } catch (cause) {
          errors.push(
            new ThreadOutboxStorageError({
              operation: "read-message",
              environmentId: null,
              threadId: null,
              messageId: null,
              fileName: entry.name,
              cause,
            }),
          );
        }
      }
    } catch (cause) {
      throw new ThreadOutboxStorageError({
        operation: "load",
        environmentId: null,
        threadId: null,
        messageId: null,
        fileName: null,
        cause,
      });
    }
    return { messages, errors };
  },
  write: async (message) => {
    const fileName = messageFileName(message.messageId);
    try {
      await trackInFlightWrite(
        (async () => {
          const file = await getMessageFile(message.messageId);
          if (file.exists && hasLegacyDeliveryAuthority(JSON.parse(await file.text()))) {
            throw new Error("Cannot overwrite a retained legacy Weavra send.");
          }
          await writeFileAtomically(file, JSON.stringify(encodeQueuedThreadMessage(message)));
        })(),
      );
    } catch (cause) {
      throw new ThreadOutboxStorageError({
        operation: "write",
        environmentId: message.environmentId,
        threadId: message.threadId,
        messageId: message.messageId,
        fileName,
        cause,
      });
    }
  },
  remove: async (message) => {
    const fileName = messageFileName(message.messageId);
    try {
      const file = await getMessageFile(message.messageId);
      if (file.exists && !hasLegacyDeliveryAuthority(JSON.parse(await file.text()))) {
        file.delete();
      }
    } catch (cause) {
      throw new ThreadOutboxStorageError({
        operation: "remove",
        environmentId: message.environmentId,
        threadId: message.threadId,
        messageId: message.messageId,
        fileName,
        cause,
      });
    }
  },
};
