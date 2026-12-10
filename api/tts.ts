import type { IncomingMessage, ServerResponse } from 'node:http';

const ALLOWED_VOICES = new Set([
  'en-IN-NeerjaExpressiveNeural',
  'en-IN-NeerjaNeural',
  'hi-IN-SwaraNeural',
]);

function stripEmojis(text: string): string {
  return text
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  try {
    const reqUrl = new URL(req.url || '/', 'http://localhost');
    const rawText = (reqUrl.searchParams.get('text') || '').slice(0, 280);
    const text = stripEmojis(rawText);

    if (!text) {
      res.statusCode = 400;
      res.end('Missing text');
      return;
    }

    const requestedVoice = reqUrl.searchParams.get('voice') || 'en-IN-NeerjaExpressiveNeural';
    const voice = ALLOWED_VOICES.has(requestedVoice)
      ? requestedVoice
      : 'en-IN-NeerjaExpressiveNeural';

    const rateNum = Number(reqUrl.searchParams.get('rate') || '0.92');
    const clampedRate = Number.isFinite(rateNum) ? Math.max(0.7, Math.min(1.2, rateNum)) : 0.92;
    const ratePct = Math.round((clampedRate - 1) * 100);
    const rateStr = `${ratePct >= 0 ? '+' : ''}${ratePct}%`;

    const { MsEdgeTTS, OUTPUT_FORMAT } = await import('msedge-tts');

    const synthesize = async (voiceId: string): Promise<Buffer> => {
      const tts = new MsEdgeTTS();
      await tts.setMetadata(voiceId, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3);
      const { audioStream } = tts.toStream(text, { rate: rateStr });
      const chunks: Buffer[] = [];
      return await new Promise<Buffer>((resolve, reject) => {
        audioStream.on('data', (chunk: Buffer) => chunks.push(Buffer.from(chunk)));
        audioStream.on('end', () => resolve(Buffer.concat(chunks)));
        audioStream.on('error', reject);
      });
    };

    let buf: Buffer;
    let usedVoice = voice;
    try {
      buf = await synthesize(voice);
    } catch {
      usedVoice = 'en-IN-NeerjaNeural';
      buf = await synthesize(usedVoice);
    }

    res.statusCode = 200;
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('X-MrB-Voice', usedVoice);
    res.setHeader('Cache-Control', 'public, s-maxage=86400, max-age=86400');
    res.end(buf);
  } catch (err) {
    res.statusCode = 503;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ ok: false, error: String(err) }));
  }
}
