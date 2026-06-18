import { create } from 'zustand';
import Taro from '@tarojs/taro';
import type { RideStatus, RideRecord } from '@/types';
import { useAppStore } from './appStore';

interface RideStore {
  status: RideStatus;
  currentRide: RideRecord | null;
  currentRouteId: string | null;
  currentRouteName: string | null;
  currentEquipmentId: string | null;
  currentEquipmentName: string | null;
  elapsedSeconds: number;
  currentDistance: number;
  currentSpeed: number;
  currentElevation: number;
  currentCalories: number;
  startRide: (routeId?: string, routeName?: string, equipmentId?: string, equipmentName?: string) => void;
  pauseRide: () => void;
  resumeRide: () => void;
  endRide: () => RideRecord | null;
  updateStats: () => void;
  resetRide: () => void;
  setCurrentEquipment: (equipmentId?: string, equipmentName?: string) => void;
}

let timerInterval: ReturnType<typeof setInterval> | null = null;

export const useRideStore = create<RideStore>((set, get) => ({
  status: 'idle',
  currentRide: null,
  currentRouteId: null,
  currentRouteName: null,
  currentEquipmentId: null,
  currentEquipmentName: null,
  elapsedSeconds: 0,
  currentDistance: 0,
  currentSpeed: 0,
  currentElevation: 0,
  currentCalories: 0,

  startRide: (routeId?: string, routeName?: string, equipmentId?: string, equipmentName?: string) => {
    console.log('[RideStore] startRide called, route:', routeId, 'equipment:', equipmentId);
    const startRecord: RideRecord = {
      id: `ride_${Date.now()}`,
      routeId,
      routeName,
      equipmentId,
      equipmentName,
      distance: 0,
      duration: 0,
      avgSpeed: 0,
      maxSpeed: 0,
      elevation: 0,
      calories: 0,
      status: 'ongoing',
      startedAt: new Date().toISOString()
    };
    set({
      status: 'ongoing',
      currentRide: startRecord,
      currentRouteId: routeId || null,
      currentRouteName: routeName || null,
      currentEquipmentId: equipmentId || null,
      currentEquipmentName: equipmentName || null,
      elapsedSeconds: 0,
      currentDistance: 0,
      currentSpeed: 0,
      currentElevation: 0,
      currentCalories: 0
    });
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = setInterval(() => {
      get().updateStats();
    }, 1000);
  },

  pauseRide: () => {
    console.log('[RideStore] pauseRide called');
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    set({ status: 'paused' });
  },

  resumeRide: () => {
    console.log('[RideStore] resumeRide called');
    set({ status: 'ongoing' });
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = setInterval(() => {
      get().updateStats();
    }, 1000);
  },

  endRide: () => {
    console.log('[RideStore] endRide called');
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    const state = get();
    const distance = state.currentDistance;
    const completedRecord: RideRecord | null = state.currentRide
      ? {
          ...state.currentRide,
          routeId: state.currentRouteId || state.currentRide.routeId,
          routeName: state.currentRouteName || state.currentRide.routeName,
          equipmentId: state.currentEquipmentId || state.currentRide.equipmentId,
          equipmentName: state.currentEquipmentName || state.currentRide.equipmentName,
          distance,
          duration: state.elapsedSeconds,
          avgSpeed: state.elapsedSeconds > 0 ? (distance / (state.elapsedSeconds / 3600)) : 0,
          maxSpeed: state.currentSpeed,
          elevation: state.currentElevation,
          calories: state.currentCalories,
          status: 'completed',
          endedAt: new Date().toISOString()
        }
      : null;
    if (completedRecord && state.currentEquipmentId) {
      useAppStore.getState().addEquipmentMileage(state.currentEquipmentId, distance);
    }
    set({
      status: 'idle',
      currentRide: null,
      currentRouteId: null,
      currentRouteName: null,
      currentEquipmentId: null,
      currentEquipmentName: null,
      elapsedSeconds: 0,
      currentDistance: 0,
      currentSpeed: 0,
      currentElevation: 0,
      currentCalories: 0
    });
    if (completedRecord) {
      useAppStore.getState().addRideRecord(completedRecord);
      setTimeout(() => {
        Taro.navigateTo({
          url: `/pages/ride-complete/index?id=${completedRecord.id}`
        });
      }, 300);
    }
    return completedRecord;
  },

  setCurrentEquipment: (equipmentId?: string, equipmentName?: string) => {
    console.log('[RideStore] setCurrentEquipment:', equipmentId, equipmentName);
    set({
      currentEquipmentId: equipmentId || null,
      currentEquipmentName: equipmentName || null
    });
  },

  updateStats: () => {
    set((state) => {
      const newSeconds = state.elapsedSeconds + 1;
      const speedFluctuation = 18 + Math.random() * 10 - 5;
      const distanceIncrement = (speedFluctuation / 3600);
      const elevationIncrement = Math.random() > 0.85 ? 0.5 + Math.random() * 1 : 0;
      const caloriesIncrement = 0.12 + Math.random() * 0.05;
      const newDistance = state.currentDistance + distanceIncrement;
      const newElevation = state.currentElevation + elevationIncrement;
      const newCalories = state.currentCalories + caloriesIncrement;
      return {
        elapsedSeconds: newSeconds,
        currentDistance: newDistance,
        currentSpeed: speedFluctuation,
        currentElevation: newElevation,
        currentCalories: newCalories,
        currentRide: state.currentRide
          ? {
              ...state.currentRide,
              maxSpeed: Math.max(state.currentRide.maxSpeed, speedFluctuation)
            }
          : null
      };
    });
  },

  resetRide: () => {
    console.log('[RideStore] resetRide called');
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    set({
      status: 'idle',
      currentRide: null,
      currentRouteId: null,
      currentRouteName: null,
      currentEquipmentId: null,
      currentEquipmentName: null,
      elapsedSeconds: 0,
      currentDistance: 0,
      currentSpeed: 0,
      currentElevation: 0,
      currentCalories: 0
    });
  }
}));
