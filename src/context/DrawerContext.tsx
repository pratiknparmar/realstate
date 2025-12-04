import React, { createContext, useContext, useState } from 'react';

type DrawerContextType = {
  dragDownAndClose: boolean;
  setDragDownAndClose: React.Dispatch<React.SetStateAction<boolean>>;
  close: boolean;
  setClose: React.Dispatch<React.SetStateAction<boolean>>;
};

const DrawerContext = createContext<DrawerContextType | undefined>(undefined);

export const DrawerProvider = ({ children }: { children: React.ReactNode }) => {
  const [dragDownAndClose, setDragDownAndClose] = useState(false);
  const [close,setClose]=useState(true)

  return (
    <DrawerContext.Provider value={{ dragDownAndClose, setDragDownAndClose,close,setClose }}>
      {children}
    </DrawerContext.Provider>
  );
};

export const useDrawer = () => {
  const context = useContext(DrawerContext);
  if (!context) throw new Error('useDrawer must be used within DrawerProvider');
  return context;
};
