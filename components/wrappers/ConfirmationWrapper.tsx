"use client";
import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import { CheckCircle2 } from "lucide-react";

// Create a context
const ConfirmationContext = createContext({
    StartPlaying: () => { },
});

export const ConfirmationProvider = ({ children }: { children: ReactNode }) => {
    const [isLoading, setLoading] = useState(false);

    function StartPlaying() {
        setLoading(true);
    }

    useEffect(() => {
        if (isLoading) {
            const timer = setTimeout(() => {
                setLoading(false);
            }, 1500);

            return () => clearTimeout(timer);
        }
    }, [isLoading]);

    return (
        <ConfirmationContext.Provider value={{ StartPlaying }}>
            {isLoading && (
                <div
                    role="status"
                    aria-live="polite"
                    aria-label="Confirmed"
                    className="fixed inset-0 z-[1201] flex items-center justify-center bg-black/30 backdrop-blur-[1px]"
                    onClick={(e) => {
                        e.stopPropagation();
                    }}
                >
                    <div className="flex flex-col items-center justify-center rounded-2xl bg-white dark:bg-slate-900 p-6 shadow-xl border border-slate-200 dark:border-slate-800">
                        <CheckCircle2 className="h-16 w-16 text-emerald-500 animate-bounce" />
                    </div>
                </div>
            )}
            {children}
        </ConfirmationContext.Provider>
    );
};

export const useConfirmation = () => {
    return useContext(ConfirmationContext);
};