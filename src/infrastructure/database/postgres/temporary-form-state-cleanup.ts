// From Infrastructure
import { temporaryFormStateRepository } from "#infrastructure/database/postgres/repositories/form/temporary-form-state/temporary-form-state.repository.js";

let timer: NodeJS.Timeout | undefined;
let running = false;

export const startTemporaryFormStateCleanup = async (): Promise<void> => {
    if (timer) return;
    const result = await temporaryFormStateRepository.deleteExpired();
    if (!result.success) throw new Error("Temporary form state cleanup failed during startup.", { cause: result.error });

    timer = setInterval(() => {
        if (running) return;
        running = true;
        void temporaryFormStateRepository.deleteExpired().finally(() => {
            running = false;
        });
    }, 60_000);
    timer.unref();
};

export const stopTemporaryFormStateCleanup = (): void => {
    if (!timer) return;
    clearInterval(timer);
    timer = undefined;
};
