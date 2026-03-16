import React, { createContext, useContext, useState } from 'react';

const AppContext = createContext();

export const useApp = () => useContext(AppContext);

export const AppProvider = ({ children }) => {
    const [globalLoading, setGlobalLoading] = useState(false);

    return (
        <AppContext.Provider value={{ globalLoading, setGlobalLoading }}>
            {children}
        </AppContext.Provider>
    );
};
