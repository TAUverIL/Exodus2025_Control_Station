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
import { StarsBackground } from "@/components/ui/stars-background.tsx";
import { Meteors } from "@/components/ui/meteors.tsx";
import { useDarkMode } from "@/lib/hooks/useDarkMode.ts";

const EditMission = () => {
  const { tasks, addTask, removeTask } = useMissionProgress();
  const [editedTasks, setEditedTasks] = useState<Task[]>([...tasks]);
  const [activeTab, setActiveTab] = useState<string>("0");
  const [activeSubTaskTab, setActiveSubTaskTab] = useState<string>("0");
  const [isOpen, setIsOpen] = useState(false);
  const { isDarkMode } = useDarkMode();

  const handleDialogOpen = (open: boolean) => {
    if (open) {
      setEditedTasks([...tasks]);
      setActiveTab("0");
      setActiveSubTaskTab("0");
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
    setActiveSubTaskTab(
      (updatedTasks[taskIndex].subTasks.length - 1).toString(),
    );
  };

  const handleRemoveSubTask = (taskIndex: number, subTaskIndex: number) => {
    const updatedTasks = [...editedTasks];
    updatedTasks[taskIndex].subTasks.splice(subTaskIndex, 1);
    setEditedTasks(updatedTasks);

    // Adjust active subtask tab if needed
    if (updatedTasks[taskIndex].subTasks.length === 0) {
      setActiveSubTaskTab("0");
    } else if (parseInt(activeSubTaskTab) === subTaskIndex) {
      setActiveSubTaskTab("0");
    } else if (parseInt(activeSubTaskTab) > subTaskIndex) {
      setActiveSubTaskTab((parseInt(activeSubTaskTab) - 1).toString());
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
      <DialogContent className="min-w-4/5 overflow-hidden transition-all">
        {isDarkMode && (
          <div className={"-z-50"}>
            <StarsBackground
              starDensity={0.0002}
              minTwinkleSpeed={2}
              maxTwinkleSpeed={2}
            />
            <Meteors number={5} />
          </div>
        )}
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
                      <ContextMenu key={index}>
                        <ContextMenuTrigger>
                          <TabsTrigger
                            className="hover:bg-accent hover:text-foreground data-[state=active]:after:bg-primary data-[state=active]:hover:bg-accent relative cursor-pointer after:absolute after:inset-x-0 after:bottom-0 after:-mb-1 after:h-0.5 data-[state=active]:bg-transparent data-[state=active]:shadow-none"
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
                        <h3 className="font-medium">
                          {task.subTasks.length} Subtasks
                        </h3>
                      </div>

                      {task.subTasks.length > 0 ? (
                        <Tabs
                          value={activeSubTaskTab}
                          onValueChange={setActiveSubTaskTab}
                        >
                          <div className="flex items-center">
                            <TabsList className="border-border text-foreground mb-2 h-auto w-full flex-wrap justify-start gap-2 rounded-none border-b bg-transparent px-0 py-1">
                              {task.subTasks.map((subtask, subtaskIndex) => (
                                <ContextMenu key={subtaskIndex}>
                                  <ContextMenuTrigger>
                                    <TabsTrigger
                                      className="hover:bg-accent hover:text-foreground data-[state=active]:after:bg-primary data-[state=active]:hover:bg-accent relative cursor-pointer after:absolute after:inset-x-0 after:bottom-0 after:-mb-1 after:h-0.5 data-[state=active]:bg-transparent data-[state=active]:shadow-none"
                                      value={subtaskIndex.toString()}
                                    >
                                      {subtask.title}
                                    </TabsTrigger>
                                  </ContextMenuTrigger>
                                  <ContextMenuContent>
                                    <ContextMenuItem
                                      className={"flex flex-row gap-2"}
                                      onClick={() =>
                                        handleRemoveSubTask(
                                          taskIndex,
                                          subtaskIndex,
                                        )
                                      }
                                    >
                                      <Trash2
                                        className={"text-rose-500"}
                                        size={16}
                                      />
                                      Remove Subtask
                                    </ContextMenuItem>
                                  </ContextMenuContent>
                                </ContextMenu>
                              ))}
                              <Button
                                className={"size-8 cursor-pointer"}
                                variant="ghost"
                                size="icon"
                                onClick={() => handleAddSubTask(taskIndex)}
                              >
                                <Plus size={16} className={"size-4"} />
                              </Button>
                            </TabsList>
                          </div>

                          {task.subTasks.map((subtask, subtaskIndex) => (
                            <TabsContent
                              key={subtaskIndex}
                              value={subtaskIndex.toString()}
                              className="space-y-4"
                            >
                              <div className="space-y-4">
                                <div>
                                  <Label
                                    className={"opacity-50"}
                                    htmlFor={`subtask-title-${taskIndex}-${subtaskIndex}`}
                                  >
                                    Title
                                  </Label>
                                  <Input
                                    id={`subtask-title-${taskIndex}-${subtaskIndex}`}
                                    value={subtask.title}
                                    onChange={(e) =>
                                      handleSubTaskChange(
                                        taskIndex,
                                        subtaskIndex,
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
                                    id={`subtask-multistage-${taskIndex}-${subtaskIndex}`}
                                    checked={subtask.isMultiStage}
                                    onCheckedChange={(checked) =>
                                      handleSubTaskChange(
                                        taskIndex,
                                        subtaskIndex,
                                        "isMultiStage",
                                        checked,
                                      )
                                    }
                                    withDot={false}
                                  />
                                  <Label
                                    className={"opacity-50"}
                                    htmlFor={`subtask-multistage-${taskIndex}-${subtaskIndex}`}
                                  >
                                    Multi-stage
                                  </Label>
                                </div>

                                {subtask.isMultiStage ? (
                                  <div>
                                    <Label
                                      className={"opacity-50"}
                                      htmlFor={`subtask-stages-${taskIndex}-${subtaskIndex}`}
                                    >
                                      Number of Stages
                                    </Label>
                                    <Input
                                      id={`subtask-stages-${taskIndex}-${subtaskIndex}`}
                                      type="number"
                                      value={subtask.numberOfStages}
                                      onChange={(e) =>
                                        handleSubTaskChange(
                                          taskIndex,
                                          subtaskIndex,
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
                                      htmlFor={`subtask-max-${taskIndex}-${subtaskIndex}`}
                                    >
                                      Max Progress
                                    </Label>
                                    <Input
                                      id={`subtask-max-${taskIndex}-${subtaskIndex}`}
                                      type="number"
                                      value={subtask.maxProgress}
                                      onChange={(e) =>
                                        handleSubTaskChange(
                                          taskIndex,
                                          subtaskIndex,
                                          "maxProgress",
                                          parseInt(e.target.value),
                                        )
                                      }
                                      className="mt-1"
                                    />
                                  </div>
                                )}
                              </div>
                            </TabsContent>
                          ))}
                        </Tabs>
                      ) : (
                        <div className="py-4 text-center text-neutral-500 select-none">
                          No subtasks.{" "}
                          <Button
                            onClick={() => handleAddSubTask(taskIndex)}
                            variant={"link"}
                            className={"px-0 text-base font-normal"}
                          >
                            Add one
                          </Button>{" "}
                          to get started.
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
