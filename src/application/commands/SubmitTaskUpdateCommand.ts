export interface SubmitTaskUpdateCommand {
  readonly taskId: string;
  readonly updateText: string;
  readonly imageRef?: string;
  readonly actorId: string;
}
