import { Worker } from '@temporalio/worker';
import * as activities from './activities';

async function run() {
  try {
    const worker = await Worker.create({
      workflowsPath: require.resolve('./workflow'),
      activities,
      taskQueue: 'hotel-offer-orchestrator',
    });
    console.log('Temporal worker started for hotel orchestrator.');
    await worker.run();
  } catch (err) {
    console.error('Failed to start Temporal worker:', err);
    process.exit(1);
  }
}

run();
