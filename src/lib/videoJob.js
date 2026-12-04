import { base44 } from '@/api/base44Client';

// A 30-second video is rendered as a long-running job: create, then poll.
const POLL_MS = 10000;
const MAX_POLLS = 42;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function renderVideo(prompt, onProgress = () => {}) {
  const { data: job } = await base44.functions.invoke('r3xVideo', { action: 'create', prompt });
  if (!job || !job.id) throw new Error('Generation failed — please try again.');

  let video = job;
  let polls = 0;
  while ((video.status === 'queued' || video.status === 'in_progress') && polls < MAX_POLLS) {
    onProgress(polls * (POLL_MS / 1000));
    await wait(POLL_MS);
    const { data } = await base44.functions.invoke('r3xVideo', {
      action: 'retrieve',
      videoId: job.id,
    });
    video = data;
    polls += 1;
  }

  if (video.status === 'failed') {
    throw new Error(video.error || 'Generation failed — please try again.');
  }
  if (video.status !== 'completed' || !video.url) {
    throw new Error('Still rendering — please try again in a moment.');
  }
  return video.url;
}