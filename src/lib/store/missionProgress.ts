import { create } from "zustand";

export interface Task {
  title: string;
  allocatedTime: number;
  elapsedTime: number;
  subTasks: SubTask[];
}

export interface SubTask {
  title: string;
  progress: number;
  isMultiStage: boolean;
  maxProgress?: number;
  numberOfStages?: number;
}

interface SMissionProgressStore {
  tasks: Task[];
  currentTaskIndex: number;
  setCurrentTaskIndex: (index: number) => void;
  displayedTaskIndex: number;
  setDisplayedTaskIndex: (index: number) => void;

  // CRUD operations for tasks
  addTask: (task: Task) => void;
  updateTask: (index: number, updatedTask: Partial<Task>) => void;
  removeTask: (index: number) => void;

  // CRUD operations for subtasks
  addSubTask: (taskIndex: number, subTask: SubTask) => void;
  updateSubTask: (
    taskIndex: number,
    subTaskIndex: number,
    updatedSubTask: Partial<SubTask>,
  ) => void;
  removeSubTask: (taskIndex: number, subTaskIndex: number) => void;
}

export const useMissionProgress = create<SMissionProgressStore>((set) => ({
  tasks: [
    {
      title: "Science Task",
      allocatedTime: 1000,
      elapsedTime: 0,
      subTasks: [
        {
          title: "Exploration",
          progress: 100,
          isMultiStage: false,
          maxProgress: 100,
        },
        {
          title: "Surface Sampling",
          progress: 100,
          isMultiStage: false,
          numberOfStages: 100,
        },
        {
          title: "Deep Sampling",
          progress: 100,
          isMultiStage: false,
          maxProgress: 100,
        },
        {
          title: "Astrobiology",
          progress: 100,
          isMultiStage: false,
          maxProgress: 100,
        },
      ],
    },
    {
      title: "Probing Task",
      allocatedTime: 1000,
      elapsedTime: 0,
      subTasks: [
        {
          title: "Locate first probe",
          progress: 1,
          isMultiStage: false,
          maxProgress: 1,
        },
        {
          title: "Collect 3 probes",
          progress: 2,
          isMultiStage: true,
          numberOfStages: 3,
        },
        {
          title: "Deliver probes",
          progress: 0,
          isMultiStage: false,
          maxProgress: 1,
        },
      ],
    },
  ],
  currentTaskIndex: 1,
  setCurrentTaskIndex: (index) => set({ currentTaskIndex: index }),
  displayedTaskIndex: 1,
  setDisplayedTaskIndex: (index) => set({ displayedTaskIndex: index }),

  // Task CRUD implementations
  addTask: (task) =>
    set((state) => ({
      tasks: [...state.tasks, task],
    })),

  updateTask: (index, updatedTask) =>
    set((state) => {
      const newTasks = [...state.tasks];
      if (index >= 0 && index < newTasks.length) {
        newTasks[index] = { ...newTasks[index], ...updatedTask };
      }
      return { tasks: newTasks };
    }),

  removeTask: (index) =>
    set((state) => {
      const newTasks = [...state.tasks];
      if (index >= 0 && index < newTasks.length) {
        newTasks.splice(index, 1);
      }
      return {
        tasks: newTasks,
        currentTaskIndex:
          state.currentTaskIndex >= newTasks.length
            ? Math.max(0, newTasks.length - 1)
            : state.currentTaskIndex,
        displayedTaskIndex:
          state.displayedTaskIndex >= newTasks.length
            ? Math.max(0, newTasks.length - 1)
            : state.displayedTaskIndex,
      };
    }),

  // SubTask CRUD implementations
  addSubTask: (taskIndex, subTask) =>
    set((state) => {
      const newTasks = [...state.tasks];
      if (taskIndex >= 0 && taskIndex < newTasks.length) {
        newTasks[taskIndex] = {
          ...newTasks[taskIndex],
          subTasks: [...newTasks[taskIndex].subTasks, subTask],
        };
      }
      return { tasks: newTasks };
    }),

  updateSubTask: (taskIndex, subTaskIndex, updatedSubTask) =>
    set((state) => {
      const newTasks = [...state.tasks];
      if (
        taskIndex >= 0 &&
        taskIndex < newTasks.length &&
        subTaskIndex >= 0 &&
        subTaskIndex < newTasks[taskIndex].subTasks.length
      ) {
        const newSubTasks = [...newTasks[taskIndex].subTasks];
        newSubTasks[subTaskIndex] = {
          ...newSubTasks[subTaskIndex],
          ...updatedSubTask,
        };
        newTasks[taskIndex] = { ...newTasks[taskIndex], subTasks: newSubTasks };
      }
      return { tasks: newTasks };
    }),

  removeSubTask: (taskIndex, subTaskIndex) =>
    set((state) => {
      const newTasks = [...state.tasks];
      if (
        taskIndex >= 0 &&
        taskIndex < newTasks.length &&
        subTaskIndex >= 0 &&
        subTaskIndex < newTasks[taskIndex].subTasks.length
      ) {
        const newSubTasks = [...newTasks[taskIndex].subTasks];
        newSubTasks.splice(subTaskIndex, 1);
        newTasks[taskIndex] = { ...newTasks[taskIndex], subTasks: newSubTasks };
      }
      return { tasks: newTasks };
    }),
}));
