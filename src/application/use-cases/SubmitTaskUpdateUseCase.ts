import { ITaskRepository } from '../ports/repositories/ITaskRepository';
import { IEventPublisher } from '../ports/IEventPublisher';
import { IUnitOfWork } from '../ports/IUnitOfWork';
import { SubmitTaskUpdateCommand } from '../commands/SubmitTaskUpdateCommand';
import { Result } from '../types/Result';

export class SubmitTaskUpdateUseCase {
  constructor(
    private readonly taskRepository: ITaskRepository,
    private readonly eventPublisher: IEventPublisher,
    private readonly unitOfWork: IUnitOfWork
  ) {}

  async execute(command: SubmitTaskUpdateCommand): Promise<Result<void>> {
    try {
      await this.unitOfWork.begin();

      const task = await this.taskRepository.findById(command.taskId);

      if (!task) {
        await this.unitOfWork.rollback();
        return Result.fail(`Task with ID ${command.taskId} not found`);
      }

      task.recordUpdate(
        command.updateText,
        command.imageRef,
        command.actorId
      );

      await this.taskRepository.save(task);

      const events = task.getDomainEvents();
      await this.eventPublisher.publishAll(events);

      await this.unitOfWork.commit();
      task.clearDomainEvents();

      return Result.ok();
    } catch (error) {
      await this.unitOfWork.rollback();

      if (error instanceof Error) {
        return Result.fail(error.message);
      }

      return Result.fail('Unexpected application error occurred');
    }
  }
}
