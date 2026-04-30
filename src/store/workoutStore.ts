import { create } from "zustand";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase/config";

export interface ExerciseSet {
  id: string;
  reps: string;
  weight: string;
  completed: boolean;
  isPR?: boolean;
}

export interface ActiveExercise {
  id: string;
  name: string;
  muscleGroup: string;
  equipment: string;
  sets: ExerciseSet[];
  notes: string;
}

export type WorkoutExerciseInput = Omit<ActiveExercise, "id" | "sets">;

interface WorkoutState {
  // Active workout
  isWorkoutActive: boolean;
  workoutTitle: string;
  exercises: ActiveExercise[];
  startTime: Date | null;
  elapsedSeconds: number;

  // Actions
  startWorkout: (title?: string, initialExercises?: WorkoutExerciseInput[]) => void;
  endWorkout: () => void; // cancel/reset
  saveWorkout: (userId: string) => Promise<void>;
  setWorkoutTitle: (title: string) => void;
  addExercise: (exercise: WorkoutExerciseInput) => void;
  removeExercise: (exerciseId: string) => void;
  addSet: (exerciseId: string) => void;
  removeSet: (exerciseId: string, setId: string) => void;
  updateSet: (exerciseId: string, setId: string, field: "reps" | "weight", value: string) => void;
  toggleSetComplete: (exerciseId: string, setId: string) => void;
  updateNotes: (exerciseId: string, notes: string) => void;
  tickTimer: () => void;
}

const genId = () => Math.random().toString(36).substring(2, 9);

export const useWorkoutStore = create<WorkoutState>((set) => ({
  isWorkoutActive: false,
  workoutTitle: "New Workout",
  exercises: [],
  startTime: null,
  elapsedSeconds: 0,

  startWorkout: (title = "New Workout", initialExercises = []) =>
    set({
      isWorkoutActive: true,
      workoutTitle: title,
      exercises: initialExercises.map((exercise) => ({
        ...exercise,
        id: genId(),
        sets: [{ id: genId(), reps: "10", weight: "0", completed: false }],
      })),
      startTime: new Date(),
      elapsedSeconds: 0,
    }),

  endWorkout: () =>
    set({ isWorkoutActive: false, workoutTitle: "New Workout", exercises: [], startTime: null, elapsedSeconds: 0 }),

  saveWorkout: async (userId: string) => {
    const { workoutTitle, exercises, elapsedSeconds, startTime } = useWorkoutStore.getState();
    if (!userId || exercises.length === 0) return;

    try {
      const workoutData = {
        title: workoutTitle,
        durationSeconds: elapsedSeconds,
        startTime: startTime ? startTime.toISOString() : new Date().toISOString(),
        timestamp: serverTimestamp(),
        exercises: exercises.map(ex => ({
          name: ex.name,
          muscleGroup: ex.muscleGroup,
          equipment: ex.equipment,
          notes: ex.notes,
          sets: ex.sets.map(s => ({ reps: s.reps, weight: s.weight, completed: s.completed, isPR: s.isPR || false }))
        }))
      };
      
      // Save to a "workouts" subcollection under the user document
      await addDoc(collection(db, "users", userId, "workouts"), workoutData);
      
      // Reset state after saving
      set({ isWorkoutActive: false, workoutTitle: "New Workout", exercises: [], startTime: null, elapsedSeconds: 0 });
    } catch (e) {
      console.error("Failed to save workout:", e);
      throw e;
    }
  },

  setWorkoutTitle: (title) => set({ workoutTitle: title }),

  addExercise: (exercise) =>
    set((state) => ({
      exercises: [
        ...state.exercises,
        {
          ...exercise,
          id: genId(),
          sets: [{ id: genId(), reps: "10", weight: "0", completed: false }],
          notes: "",
        },
      ],
    })),

  removeExercise: (exerciseId) =>
    set((state) => ({ exercises: state.exercises.filter((e) => e.id !== exerciseId) })),

  addSet: (exerciseId) =>
    set((state) => ({
      exercises: state.exercises.map((e) => {
        if (e.id !== exerciseId) return e;
        const lastSet = e.sets[e.sets.length - 1];
        return {
          ...e,
          sets: [...e.sets, { id: genId(), reps: lastSet?.reps ?? "10", weight: lastSet?.weight ?? "0", completed: false }],
        };
      }),
    })),

  removeSet: (exerciseId, setId) =>
    set((state) => ({
      exercises: state.exercises.map((e) =>
        e.id === exerciseId ? { ...e, sets: e.sets.filter((s) => s.id !== setId) } : e
      ),
    })),

  updateSet: (exerciseId, setId, field, value) =>
    set((state) => ({
      exercises: state.exercises.map((e) =>
        e.id === exerciseId
          ? { ...e, sets: e.sets.map((s) => (s.id === setId ? { ...s, [field]: value } : s)) }
          : e
      ),
    })),

  toggleSetComplete: (exerciseId, setId) =>
    set((state) => ({
      exercises: state.exercises.map((e) =>
        e.id === exerciseId
          ? { ...e, sets: e.sets.map((s) => (s.id === setId ? { ...s, completed: !s.completed } : s)) }
          : e
      ),
    })),

  updateNotes: (exerciseId, notes) =>
    set((state) => ({
      exercises: state.exercises.map((e) => (e.id === exerciseId ? { ...e, notes } : e)),
    })),

  tickTimer: () => set((state) => ({ elapsedSeconds: state.elapsedSeconds + 1 })),
}));
