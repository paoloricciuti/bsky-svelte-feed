export async function send_telegram_message({
	bot_token,
	chat_id,
	text,
	signal
}: {
	bot_token: string;
	chat_id: string;
	text: string;
	signal: AbortSignal;
}) {
	const response = await fetch(`https://api.telegram.org/bot${bot_token}/sendMessage`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ chat_id, text }),
		signal: AbortSignal.any([signal, AbortSignal.timeout(10_000)])
	});
	if (!response.ok) {
		throw new Error(`Telegram returned HTTP ${response.status}`);
	}
	const result = await response.json();
	if (result.ok !== true) {
		throw new Error('Telegram did not accept the notification');
	}
}
