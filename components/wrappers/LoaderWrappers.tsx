"use client"
import { createContext, ReactNode, useContext, useState } from "react";
import { Loader2 } from "lucide-react";

// Create a context
const LoadingContext = createContext({
    isLoading: false,
    setLoading: (loading: boolean) => { },
});

// Provider component
export const LoadingProvider = ({ children }: { children: ReactNode }) => {
    const [isLoading, setLoading] = useState(false);

    return (
        <LoadingContext.Provider value={{ isLoading, setLoading }}>
            {isLoading && (
                <div
                    role="status"
                    aria-live="polite"
                    aria-label="Loading"
                    className="fixed inset-0 z-[1201] flex items-center justify-center bg-transparent"
                    onClick={(e) => {
                        e.stopPropagation();
                    }}
                >
                    <Loader2 className="h-10 w-10 animate-spin text-[#E31B23]" />
                </div>
            )}
            {children}
        </LoadingContext.Provider>
    );
};

// Custom hook to use loading context
export const useLoading = () => {
    return useContext(LoadingContext);
};
