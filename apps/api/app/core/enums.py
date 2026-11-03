from enum import StrEnum

class TaskStatus(StrEnum):
    TODO = "TODO"
    IN_PROGRESS = "IN_PROGRESS"
    DONE = "DONE"

class CalendarEventType(StrEnum):
    PROJECT_DUE = "PROJECT_DUE"
    TASK_DUE = "TASK_DUE"
