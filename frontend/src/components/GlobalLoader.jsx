import React, { createContext, useContext, useState } from 'react';

const LoaderContext = createContext();

export const useLoader = () => useContext(LoaderContext);

export const LoaderProvider = ({ children }) => {
    const [isLoading, setIsLoading] = useState(false);

    return (
        <LoaderContext.Provider value={{ isLoading, setIsLoading }}>
            {children}
            {isLoading && (
                <div className="global-loading-overlay animate-fade-in">
                    <div className="spinner"></div>
                </div>
            )}
        </LoaderContext.Provider>
    );
};
