const FAILURE_THRESHOLD = 5;
const NOTIFICATION_RETRY_MS = 60_000;

type Outage = {
	started_at: number;
	last_notification_attempt: number;
	notified: boolean;
	pending?: Promise<void>;
};

export function create_jetstream_alerts({
	endpoint,
	label,
	notify,
	signal
}: {
	endpoint: string;
	label: string;
	notify?: (text: string) => Promise<void>;
	signal: AbortSignal;
}) {
	let outage: Outage | undefined;

	async function send(text: string) {
		if (!notify || signal.aborted) return false;
		try {
			await notify(text);
			return true;
		} catch {
			// Fetch errors may contain the Telegram URL, which includes the bot token.
			if (!signal.aborted) console.warn('jetstream notification delivery failed');
			return false;
		}
	}

	return {
		async failed(attempt_number: number) {
			if (!notify || signal.aborted) return;
			const now = Date.now();
			const current = (outage ??= {
				started_at: now,
				last_notification_attempt: -Infinity,
				notified: false
			});
			if (
				attempt_number < FAILURE_THRESHOLD ||
				current.notified ||
				current.pending ||
				now - current.last_notification_attempt < NOTIFICATION_RETRY_MS
			) {
				return;
			}

			current.last_notification_attempt = now;
			current.pending = (async () => {
				current.notified = await send(
					`Jetstream connection alert — ${label}\n` +
						`${attempt_number} consecutive connection failures. New posts may be delayed.\n` +
						`Endpoint: ${endpoint}\nSince: ${new Date(current.started_at).toISOString()}\n` +
						'Automatic reconnection is still running.'
				);
			})();
			try {
				await current.pending;
			} finally {
				current.pending = undefined;
			}
		},
		async connected() {
			const previous = outage;
			outage = undefined;
			if (!previous || signal.aborted) return;
			const duration_seconds = Math.round((Date.now() - previous.started_at) / 1000);
			// Preserve alert/recovery ordering if reconnection happens during delivery.
			await previous.pending;
			if (previous.notified) {
				await send(
					`Jetstream reconnected — ${label}\n` +
						`Connection restored after ${duration_seconds}s.\nEndpoint: ${endpoint}`
				);
			}
		}
	};
}
