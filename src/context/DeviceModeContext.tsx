/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from 'react';

export type DeviceMode = 'auto' | 'mobile' | 'desktop';

interface DeviceModeContextType {
  deviceMode: DeviceMode;
  setDeviceMode: (mode: DeviceMode) => void;
  isMobileView: boolean;
  isDesktopView: boolean;
}

const DeviceModeContext = createContext<DeviceModeContextType | null>(null);

export const DeviceModeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [deviceMode, setDeviceMode] = useState<DeviceMode>('auto');
  const [windowWidth, setWindowWidth] = useState<number>(
    typeof window !== 'undefined' ? window.innerWidth : 1200
  );

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isMobileView = deviceMode === 'mobile' || (deviceMode === 'auto' && windowWidth < 1024);
  const isDesktopView = deviceMode === 'desktop' || (deviceMode === 'auto' && windowWidth >= 1024);

  return (
    <DeviceModeContext.Provider
      value={{
        deviceMode,
        setDeviceMode,
        isMobileView,
        isDesktopView,
      }}
    >
      {children}
    </DeviceModeContext.Provider>
  );
};

export const useDeviceMode = () => {
  const ctx = useContext(DeviceModeContext);
  if (!ctx) {
    throw new Error('useDeviceMode must be used within a DeviceModeProvider');
  }
  return ctx;
};
