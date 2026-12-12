import assert from "node:assert/strict";
import { test } from "node:test";

import type { Resend } from "resend";

import { resolveSettings } from "../settings.ts";
import {
  createEmailService,
  createLazyEmailService,
  resolveEmailAddresses,
  resolveEmailDriver,
  resolveSmtpConfig,
  type EmailService,
} from "./email.ts";

// What the Resend client is asked to do when the service turns a request
// away for rate. Nothing here talks to Resend.

type Answer = {
  data: { id: string } | null;
  error: { message: string; name: string; statusCode: number } | null;
  headers: Record<string, string> | null;
};

const RATE_LIMITED: Answer = {
  data: null,
  error: {
    message:
      "Too many requests. Please limit the number of requests per second.",
    name: "rate_limit_exceeded",
    statusCode: 429,
  },
  headers: { "retry-after": "1" },
};

const SENT: Answer = { data: { id: "email_1" }, error: null, headers: {} };

const MESSAGE = {
  subject: "Your signed copy",
  template: "completion_notification" as const,
  textBody: "Attached.",
  to: "signer@example.test",
};

/** An email service whose Resend client gives these answers, in order. */
function serviceAnswering(answers: Answer[]) {
  const waits: number[] = [];
  let requests = 0;
  const next = async () => {
    const answer = answers[Math.min(requests, answers.length - 1)];

    requests += 1;

    return answer;
  };
  const service = createEmailService({
    resendClient: {
      batch: { send: next },
      emails: { send: next },
    } as unknown as Resend,
    resolveAddresses: async () => ({
      senderAddress: "Example <hello@example.test>",
      supportAddress: null,
    }),
    wait: async (milliseconds) => {
      waits.push(milliseconds);
    },
  });

  return { requests: () => requests, service, waits };
}

test("a message Resend turns away for rate is sent again after the wait it names", async () => {
  const { requests, service, waits } = serviceAnswering([
    RATE_LIMITED,
    { ...RATE_LIMITED, headers: { "retry-after": "2" } },
    SENT,
  ]);

  const delivery = await service.send(MESSAGE);

  assert.equal(delivery.messageId, "email_1");
  assert.equal(requests(), 3);
  assert.deepEqual(waits, [1000, 2000]);
});

test("a rate limit that does not clear is reported after a few tries", async () => {
  const { requests, service, waits } = serviceAnswering([RATE_LIMITED]);

  await assert.rejects(service.send(MESSAGE), /Too many requests/);
  // The first try and three more.
  assert.equal(requests(), 4);
  assert.equal(waits.length, 3);
});

test("the wait is a second when Resend names none, and is never long", async () => {
  const { service, waits } = serviceAnswering([
    { ...RATE_LIMITED, headers: null },
    { ...RATE_LIMITED, headers: { "retry-after": "3600" } },
    SENT,
  ]);

  await service.send(MESSAGE);

  assert.deepEqual(waits, [1000, 5000]);
});

test("a used-up quota is reported at once: waiting a second does not bring it back", async () => {
  const { requests, service, waits } = serviceAnswering([
    {
      data: null,
      error: {
        message: "You have exceeded your daily email sending quota.",
        name: "daily_quota_exceeded",
        statusCode: 429,
      },
      headers: { "retry-after": "1" },
    },
  ]);

  await assert.rejects(service.send(MESSAGE), /daily email sending quota/);
  assert.equal(requests(), 1);
  assert.deepEqual(waits, []);
});

test("a batch turned away for rate is sent again too", async () => {
  const { requests, service } = serviceAnswering([
    RATE_LIMITED,
    {
      data: { data: [{ id: "email_1" }] } as unknown as { id: string },
      error: null,
      headers: {},
    },
  ]);

  const deliveries = await service.sendBatch([MESSAGE]);

  assert.equal(deliveries[0]?.messageId, "email_1");
  assert.equal(requests(), 2);
});

test("a lazy email service is only built when it first sends, and only once", async () => {
  let built = 0;
  const service = createLazyEmailService(() => {
    built += 1;

    return {
      async send(message) {
        return { accepted: [message.to], messageId: "m-1", rejected: [] };
      },
      async sendBatch() {
        return [];
      },
    } satisfies EmailService;
  });

  assert.equal(built, 0);
  await service.send(MESSAGE);
  await service.sendBatch([MESSAGE]);
  assert.equal(built, 1);
});

test("a lazy email service with no provider fails the send, not its creation (issue #96)", async () => {
  const service = createLazyEmailService(() => createEmailService({ env: {} }));

  await assert.rejects(service.send(MESSAGE), /RESEND_API_KEY/);
});

test("Gmail SMTP credentials auto-select the smtp driver and strip app-password spaces", async () => {
  const env = {
    SMTP_PASS: "abcd efgh ijkl mnop",
    SMTP_USER: "edplusnpass@gmail.com",
  };

  assert.equal(resolveEmailDriver(env), "smtp");
  assert.deepEqual(resolveSmtpConfig(env), {
    fromAddress: "edplusnpass@gmail.com",
    host: "smtp.gmail.com",
    pass: "abcdefghijklmnop",
    port: 465,
    secure: true,
    user: "edplusnpass@gmail.com",
  });

  const addresses = await resolveEmailAddresses(
    env,
    resolveSettings(null, env),
  );

  assert.equal(addresses.senderAddress, "SignuDoc <edplusnpass@gmail.com>");
  assert.equal(
    resolveEmailDriver({ ...env, RESEND_API_KEY: "re_stale_key" }),
    "smtp",
  );
  assert.equal(
    resolveEmailDriver({
      ...env,
      EMAIL_DRIVER: "resend",
      RESEND_API_KEY: "re_explicit_key",
    }),
    "resend",
  );
});

test("SMTP email service delivers single and batch messages with attachments", async () => {
  const sent: Array<Record<string, unknown>> = [];
  const service = createEmailService({
    env: {
      SMTP_PASS: "abcdefghijklmnop",
      SMTP_USER: "edplusnpass@gmail.com",
    },
    resolveAddresses: async () => ({
      senderAddress: "edplus <edplusnpass@gmail.com>",
      supportAddress: "edplusnpass@gmail.com",
    }),
    smtpTransporter: {
      async sendMail(mailOptions: Record<string, unknown>) {
        sent.push(mailOptions);
        return { messageId: `<smtp-${sent.length}@gmail.com>` };
      },
    } as never,
  });

  const single = await service.send({
    ...MESSAGE,
    attachments: [
      {
        content: new Uint8Array([37, 80, 68, 70]),
        contentType: "application/pdf",
        filename: "signed.pdf",
      },
    ],
  });
  const batch = await service.sendBatch([MESSAGE]);

  assert.equal(single.messageId, "<smtp-1@gmail.com>");
  assert.equal(batch[0]?.messageId, "<smtp-2@gmail.com>");
  assert.equal(sent.length, 2);
  assert.equal(sent[0]?.from, "edplus <edplusnpass@gmail.com>");
  assert.equal(sent[0]?.replyTo, "edplusnpass@gmail.com");
  assert.equal((sent[0]?.attachments as unknown[])?.length, 1);
});
