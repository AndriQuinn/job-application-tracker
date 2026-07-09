import { AuthProvider } from "./AuthContext";
import { ModalProvider } from "./ModalContext";
import { LetterProvider } from "./LetterContext";

export default function AppProvider({children} : {children: React.ReactNode}) {
    return (
        <AuthProvider>
            <ModalProvider>
                <LetterProvider>
                    {children}
                </LetterProvider>
            </ModalProvider>
        </AuthProvider>
    )
}
