import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog.tsx";
import {
  ChevronLeft,
  ChevronRight,
  LucidePencil,
  LucideRocket,
  Plus,
  PlusCircle,
  Save,
  Trash2,
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Input } from "@/components/ui/input.tsx";
import { Label } from "@/components/ui/label.tsx";
import { Switch } from "@/components/ui/switch.tsx";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs.tsx";
import { Card, CardContent, CardHeader } from "@/components/ui/card.tsx";
import { SubTask, Task, useMissionProgress } from "@/lib/store.ts";
import { ErrorBoundary } from "react-error-boundary";
import Fallback from "@/components/Fallback.tsx";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/components/ui/context-menu.tsx";
import { toast } from "sonner";

const EditMission = () => {
  const { tasks, addTask, removeTask } = useMissionProgress();
  const [editedTasks, setEditedTasks] = useState<Task[]>([...tasks]);
  const [activeTab, setActiveTab] = useState<string>("0");
  const [isOpen, setIsOpen] = useState(false);

  const [currentSubTaskIndex, setCurrentSubTaskIndex] = useState<number>(0);

  const handleDialogOpen = (open: boolean) => {
    if (open) {
      setEditedTasks([...tasks]);
      setActiveTab("0");
      setCurrentSubTaskIndex(0);
    }
    setIsOpen(open);
  };

  const saveChanges = () => {
    tasks.forEach(() => removeTask(0));
    editedTasks.forEach((task) => addTask(task));
    toast.success("Mission saved successfully.");
    setIsOpen(false);
  };

  const handleTaskChange = (
    taskIndex: number,
    field: keyof Task,
    value: string | number | SubTask[],
  ) => {
    const updatedTasks = [...editedTasks];
    if (
      field === "title" ||
      field === "allocatedTime" ||
      field === "elapsedTime"
    ) {
      updatedTasks[taskIndex] = {
        ...updatedTasks[taskIndex],
        [field]: value,
      };
    }
    setEditedTasks(updatedTasks);
  };

  const handleSubTaskChange = (
    taskIndex: number,
    subTaskIndex: number,
    field: keyof SubTask,
    value: string | number | boolean,
  ) => {
    const updatedTasks = [...editedTasks];
    const updatedSubTasks = [...updatedTasks[taskIndex].subTasks];

    updatedSubTasks[subTaskIndex] = {
      ...updatedSubTasks[subTaskIndex],
      [field]: value,
    };

    if (field === "isMultiStage") {
      if (value) {
        updatedSubTasks[subTaskIndex].numberOfStages =
          updatedSubTasks[subTaskIndex].maxProgress || 3;
        delete updatedSubTasks[subTaskIndex].maxProgress;
      } else {
        updatedSubTasks[subTaskIndex].maxProgress =
          updatedSubTasks[subTaskIndex].numberOfStages || 100;
        delete updatedSubTasks[subTaskIndex].numberOfStages;
      }
    }

    updatedTasks[taskIndex] = {
      ...updatedTasks[taskIndex],
      subTasks: updatedSubTasks,
    };

    setEditedTasks(updatedTasks);
  };

  const handleAddTask = () => {
    const newTask: Task = {
      title: "New Task",
      allocatedTime: 1000,
      elapsedTime: 0,
      subTasks: [],
    };
    const newTasks = [...editedTasks, newTask];
    setEditedTasks(newTasks);
    setActiveTab((newTasks.length - 1).toString());
  };

  const handleRemoveTask = (taskIndex: number) => {
    const updatedTasks = [...editedTasks];
    updatedTasks.splice(taskIndex, 1);
    setEditedTasks(updatedTasks);

    // Adjust active tab if needed
    if (updatedTasks.length === 0) {
      setActiveTab("add");
    } else if (parseInt(activeTab) === taskIndex) {
      setActiveTab("0");
    } else if (parseInt(activeTab) > taskIndex) {
      setActiveTab((parseInt(activeTab) - 1).toString());
    }
  };

  const handleAddSubTask = (taskIndex: number) => {
    const updatedTasks = [...editedTasks];
    const newSubTask: SubTask = {
      title: "New Subtask",
      progress: 0,
      isMultiStage: false,
      maxProgress: 100,
    };
    updatedTasks[taskIndex].subTasks.push(newSubTask);
    setEditedTasks(updatedTasks);
    setCurrentSubTaskIndex(updatedTasks[taskIndex].subTasks.length - 1);
  };

  const handleRemoveSubTask = (taskIndex: number, subTaskIndex: number) => {
    const updatedTasks = [...editedTasks];
    updatedTasks[taskIndex].subTasks.splice(subTaskIndex, 1);
    setEditedTasks(updatedTasks);

    if (updatedTasks[taskIndex].subTasks.length === 0) {
      setCurrentSubTaskIndex(0);
    } else if (currentSubTaskIndex >= updatedTasks[taskIndex].subTasks.length) {
      setCurrentSubTaskIndex(updatedTasks[taskIndex].subTasks.length - 1);
    }
  };

  const navigateSubTask = (direction: "prev" | "next", taskIndex: number) => {
    const subtasksCount = editedTasks[taskIndex].subTasks.length;
    if (subtasksCount === 0) return;

    if (direction === "prev") {
      setCurrentSubTaskIndex((prev) => (prev > 0 ? prev - 1 : prev));
    } else {
      setCurrentSubTaskIndex((prev) =>
        prev < subtasksCount - 1 ? prev + 1 : prev,
      );
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleDialogOpen}>
      <TooltipProvider>
        <Tooltip delayDuration={200}>
          <TooltipTrigger asChild>
            <div
              className={
                "group relative h-4 w-4 cursor-pointer *:absolute *:top-1/2 *:left-1/2 *:translate-x-[-50%] *:translate-y-[-50%] *:transform *:transition-all"
              }
            >
              <DialogTrigger asChild>
                <LucidePencil
                  className="scale-0 text-neutral-500 opacity-0 group-hover:scale-100 group-hover:opacity-100 group-active:scale-90"
                  size={18}
                  onClick={(e) => {
                    e.stopPropagation();
                  }}
                />
              </DialogTrigger>
              <LucideRocket
                className="text-red-500 group-hover:scale-0 group-hover:opacity-0"
                size={18}
              />
            </div>
          </TooltipTrigger>

          <TooltipContent side="bottom">Edit mission progress</TooltipContent>
        </Tooltip>
      </TooltipProvider>
      <DialogContent className="max-w-2xl overflow-hidden">
        <ErrorBoundary FallbackComponent={Fallback}>
          <DialogHeader>
            <DialogTitle>Edit Mission</DialogTitle>
            <DialogDescription>
              Edit the mission progress and tasks
            </DialogDescription>
          </DialogHeader>
          <section>
            {editedTasks.length > 0 ? (
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <div className="flex items-center">
                  <TabsList className="border-border text-foreground mb-2 h-auto w-full flex-wrap justify-start gap-2 rounded-none border-b bg-transparent px-0 py-1">
                    {editedTasks.map((task, index) => (
                      <ContextMenu>
                        <ContextMenuTrigger>
                          <TabsTrigger
                            className="hover:bg-accent hover:text-foreground data-[state=active]:after:bg-primary data-[state=active]:hover:bg-accent relative cursor-pointer after:absolute after:inset-x-0 after:bottom-0 after:-mb-1 after:h-0.5 data-[state=active]:bg-transparent data-[state=active]:shadow-none"
                            key={index}
                            value={index.toString()}
                          >
                            {task.title}
                          </TabsTrigger>
                        </ContextMenuTrigger>
                        <ContextMenuContent>
                          <ContextMenuItem
                            className={"flex flex-row gap-2"}
                            onClick={() => handleRemoveTask(index)}
                          >
                            <Trash2 className={"text-rose-500"} size={16} />
                            Remove Task
                          </ContextMenuItem>
                        </ContextMenuContent>
                      </ContextMenu>
                    ))}
                    <Button
                      className={"size-8 cursor-pointer"}
                      variant="ghost"
                      size="icon"
                      onClick={handleAddTask}
                    >
                      <Plus size={16} className={"size-4"} />
                    </Button>
                  </TabsList>
                </div>

                {editedTasks.map((task, taskIndex) => (
                  <TabsContent
                    key={taskIndex}
                    value={taskIndex.toString()}
                    className="space-y-4"
                  >
                    <div className="mt-4 space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label
                            className={"opacity-50"}
                            htmlFor={`task-title-${taskIndex}`}
                          >
                            Task Title
                          </Label>
                          <Input
                            id={`task-title-${taskIndex}`}
                            value={task.title}
                            onChange={(e) =>
                              handleTaskChange(
                                taskIndex,
                                "title",
                                e.target.value,
                              )
                            }
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label
                            className={"opacity-50"}
                            htmlFor={`task-time-${taskIndex}`}
                          >
                            Allocated Time
                          </Label>
                          <Input
                            id={`task-time-${taskIndex}`}
                            type="number"
                            value={task.allocatedTime}
                            onChange={(e) =>
                              handleTaskChange(
                                taskIndex,
                                "allocatedTime",
                                parseInt(e.target.value),
                              )
                            }
                            className="mt-1"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="mt-6">
                      <div className="mb-4 flex items-center justify-between">
                        <div className="flex items-center gap-3 text-center">
                          <section
                            className={"flex flex-row items-center gap-1"}
                          >
                            <Button
                              variant="ghost"
                              size="icon"
                              className={"size-8"}
                              onClick={() => navigateSubTask("prev", taskIndex)}
                              disabled={
                                currentSubTaskIndex === 0 ||
                                task.subTasks.length === 0
                              }
                            >
                              <ChevronLeft size={16} />
                            </Button>

                            <Button
                              variant="ghost"
                              size="icon"
                              className={"size-8"}
                              onClick={() => navigateSubTask("next", taskIndex)}
                              disabled={
                                currentSubTaskIndex ===
                                  task.subTasks.length - 1 ||
                                task.subTasks.length === 0
                              }
                            >
                              <ChevronRight size={16} />
                            </Button>
                          </section>
                          <span className="font-medium select-none">
                            {task.subTasks.length
                              ? `Subtask ${currentSubTaskIndex + 1} of ${task.subTasks.length}`
                              : "Subtasks"}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleAddSubTask(taskIndex)}
                            className="flex items-center gap-2"
                          >
                            <PlusCircle size={16} />
                            New Subtask
                          </Button>
                          <Button
                            variant="destructive"
                            className={"size-8"}
                            size={"icon"}
                            onClick={() =>
                              handleRemoveSubTask(
                                taskIndex,
                                currentSubTaskIndex,
                              )
                            }
                          >
                            <Trash2 size={16} />
                          </Button>
                        </div>
                      </div>

                      {task.subTasks.length > 0 ? (
                        <div className="space-y-4">
                          {task.subTasks.length > 0 &&
                            task.subTasks[currentSubTaskIndex] && (
                              <Card>
                                <CardHeader className="flex items-start justify-between select-none">
                                  {task.subTasks[currentSubTaskIndex].title}
                                </CardHeader>
                                <CardContent>
                                  <div className="space-y-4">
                                    <div>
                                      <Label
                                        className={"opacity-50"}
                                        htmlFor={`subtask-title-${taskIndex}-${currentSubTaskIndex}`}
                                      >
                                        Title
                                      </Label>
                                      <Input
                                        id={`subtask-title-${taskIndex}-${currentSubTaskIndex}`}
                                        value={
                                          task.subTasks[currentSubTaskIndex]
                                            .title
                                        }
                                        onChange={(e) =>
                                          handleSubTaskChange(
                                            taskIndex,
                                            currentSubTaskIndex,
                                            "title",
                                            e.target.value,
                                          )
                                        }
                                        className="mt-1"
                                      />
                                    </div>

                                    <div className="flex items-center gap-2">
                                      <Switch
                                        className={"scale-90"}
                                        id={`subtask-multistage-${taskIndex}-${currentSubTaskIndex}`}
                                        checked={
                                          task.subTasks[currentSubTaskIndex]
                                            .isMultiStage
                                        }
                                        onCheckedChange={(checked) =>
                                          handleSubTaskChange(
                                            taskIndex,
                                            currentSubTaskIndex,
                                            "isMultiStage",
                                            checked,
                                          )
                                        }
                                        withDot={false}
                                      />
                                      <Label
                                        className={"opacity-50"}
                                        htmlFor={`subtask-multistage-${taskIndex}-${currentSubTaskIndex}`}
                                      >
                                        Multi-stage
                                      </Label>
                                    </div>

                                    {task.subTasks[currentSubTaskIndex]
                                      .isMultiStage ? (
                                      <div>
                                        <Label
                                          className={"opacity-50"}
                                          htmlFor={`subtask-stages-${taskIndex}-${currentSubTaskIndex}`}
                                        >
                                          Number of Stages
                                        </Label>
                                        <Input
                                          id={`subtask-stages-${taskIndex}-${currentSubTaskIndex}`}
                                          type="number"
                                          value={
                                            task.subTasks[currentSubTaskIndex]
                                              .numberOfStages
                                          }
                                          onChange={(e) =>
                                            handleSubTaskChange(
                                              taskIndex,
                                              currentSubTaskIndex,
                                              "numberOfStages",
                                              parseInt(e.target.value),
                                            )
                                          }
                                          className="mt-1"
                                        />
                                      </div>
                                    ) : (
                                      <div>
                                        <Label
                                          className={"opacity-50"}
                                          htmlFor={`subtask-max-${taskIndex}-${currentSubTaskIndex}`}
                                        >
                                          Max Progress
                                        </Label>
                                        <Input
                                          id={`subtask-max-${taskIndex}-${currentSubTaskIndex}`}
                                          type="number"
                                          value={
                                            task.subTasks[currentSubTaskIndex]
                                              .maxProgress
                                          }
                                          onChange={(e) =>
                                            handleSubTaskChange(
                                              taskIndex,
                                              currentSubTaskIndex,
                                              "maxProgress",
                                              parseInt(e.target.value),
                                            )
                                          }
                                          className="mt-1"
                                        />
                                      </div>
                                    )}
                                  </div>
                                </CardContent>
                              </Card>
                            )}
                        </div>
                      ) : (
                        <div className="py-4 text-center text-neutral-500 select-none">
                          No subtasks. Add one to get started.
                        </div>
                      )}
                    </div>
                  </TabsContent>
                ))}
              </Tabs>
            ) : (
              <div className="rounded-lg border py-8 text-center text-neutral-500 select-none">
                <p>No tasks. Add a task to get started.</p>
                <Button onClick={handleAddTask} className="mt-4">
                  <PlusCircle size={16} className="mr-2" />
                  Add Task
                </Button>
              </div>
            )}
          </section>
          <DialogFooter>
            <Button
              variant="default"
              onClick={saveChanges}
              className="flex items-center gap-2"
            >
              <Save size={16} />
              Save Mission
            </Button>
          </DialogFooter>
        </ErrorBoundary>
      </DialogContent>
    </Dialog>
  );
};

export default EditMission;
