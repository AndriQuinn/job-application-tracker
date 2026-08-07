
'use client'

import "@/app/globals.css";
import { AppSideBar } from "@/components/layout";
import { robotoCondensed } from "@/fonts/Fonts";
import ButtonIcon from "@/components/buttons/ButtonIcon";
import { useState, useRef } from "react";
import Switch from "@/components/buttons/Switch";
import { useUser } from "@/context/AuthContext";
import { deleteAllApplications, deleteUserAccount } from "@/lib/actions";
import { OctagonAlert } from "lucide-react";
import IconComponent from "@/components/IconComponent.";
import { createSupabaseClient } from "@/lib/supabase/client";
import { useModal } from "@/context/ModalContext";
import Modal from "@/components/Modal";

type ModalContentProps = {
    onClose: () => void
    onConfirm: () => void
    label: string
    body: string
}

export default function SettingsPage() {

    const { user } = useUser()

    return (
        <>  
            <Modal/>
            <div className="grid grid-cols-6 bg-surface min-h-screen overflow-hidden">
                <AppSideBar/>
                {!user ? <SimpleSkeletonLoader/> : <SettingsSection/>}
            </div>   
        </>
    )
}

function SettingsSection() {
    return (
        <main className="flex flex-col col-span-5 px-8 py-12 gap-y-8 h-screen overflow-y-auto">
            <header className="flex flex-col gap-y-1">
                <h1 className={`text-black text-2xl font-semibold  ${robotoCondensed}`}> Settings </h1>
                <h2 className="text-gray text-sm"> Manage your account and preferences </h2>
            </header>
            <div className="flex flex-col gap-y-5">
                <ProfileSettings/>
                <NotificationSettings/>
                <IntegrationSettings/>
                <DangerZoneSettings/>
            </div>
        </main>
    )
}

// ========== Page Sections ==========

function ProfileSettings() {

    const { user } = useUser()
    const timerRef = useRef<ReturnType<typeof setTimeout>>(null)

    console.log('Context User: ',user)

    const [username, setUserName] = useState(user!.name ?? '')

    async function updateUsermame(username: string) {
        const supabase =  createSupabaseClient()

        const { data, error } = await supabase.auth.updateUser({
            data: { full_name: username }
        })

        if (error) console.log('Error in updating username', error)
    }


    function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
        setUserName(e.target.value)

        if (timerRef.current) {
            clearTimeout(timerRef.current)
        }

        timerRef.current = setTimeout( async () => {
            await updateUsermame(e.target.value)
        }, 500)
    }

    return (
        <section className="flex flex-col bg-white w-[50vw] rounded-xl border border-surface-border">
            <header className="flex flex-col py-4 px-5">
                <h2 className="text-sm font-semibold"> Profile</h2>
                <h3 className="text-gray text-xs"> Your personal information </h3>
            </header>
            <div className="bg-surface-border h-[1px] w-full"></div>
            <div className="flex flex-row justify-between items-center py-4 px-5">
                <label className="text-sm"> Full name </label>
                <input type="text" value={username} onChange={handleChange} className="text-sm px-4 py-2 bg-surface rounded-xl border border-surface-border"/>
            </div>
            <div className="bg-surface-border h-[1px] w-full"></div>
            <div className="flex flex-row justify-between items-center py-4 px-5">
                <label className="text-sm"> Email </label>
                <p className="text-sm">{user?.email}</p>
            </div>
            <div className="bg-surface-border h-[1px] w-full"></div>
            <div className="flex flex-row justify-between items-center py-4 px-5">
                <label className="text-sm"> Timezone </label>
                <input type="text" className="text-sm px-4 py-2 bg-surface rounded-xl border border-surface-border"/>
            </div>
        </section>
    )
}

function NotificationSettings() {

    const { user } = useUser()

    return (
        <section className="flex flex-col bg-white w-[50vw] rounded-xl border border-surface-border">
            <header className="flex flex-col py-4 px-5">
                <h2 className="text-sm font-semibold"> Notification</h2>
                <h3 className="text-gray text-xs"> Follow-up reminders and alerts </h3>
            </header>
            <div className="bg-surface-border h-[1px] w-full"></div>
            <div className="flex flex-row justify-between items-center py-4 px-5">
                <div>
                    <label className="text-sm"> Follow-up reminders </label>
                    <p className="text-gray text-xs"> Daily email when a follow-up date is due </p>
                </div>
                <Switch/>
            </div>
            <div className="bg-surface-border h-[1px] w-full"></div>
            <div className="flex flex-row justify-between items-center py-4 px-5">
                <div>
                    <label className="text-sm"> Weekly summary </label>
                    <p className="text-gray text-xs"> Summary of your pipeline every monday </p>
                </div>
                <Switch/>
            </div>
            <div className="bg-surface-border h-[1px] w-full"></div>
            <div className="flex flex-row justify-between items-center py-4 px-5">
                <label className="text-sm"> Reminder Email </label>
                <p className="text-sm">{user?.email}</p>
            </div>
        </section>
    )
}

function IntegrationSettings() {
    return (
        <section className="flex flex-col bg-white w-[50vw] rounded-xl border border-surface-border">
            <header className="flex flex-col py-4 px-5">
                <h2 className="text-sm font-semibold"> Integrations </h2>
                <h3 className="text-gray text-xs"> Connected services </h3>
            </header>
            <div className="bg-surface-border h-[1px] w-full"></div>
            <div className="flex flex-row justify-between items-center py-4 px-5">
                <div>
                    <label className="text-sm"> Gemini API </label>
                    <p className="text-gray text-xs"> Used for AI cover letter generation </p>
                </div>
                <div className="text-[10px] font-semibold py-[2px] px-[8px] rounded-full capitalize bg-green-badge-bg text-green-badge"> Connected </div>
            </div>
            <div className="bg-surface-border h-[1px] w-full"></div>
            <div className="flex flex-row justify-between items-center py-4 px-5">
                <div>
                    <label className="text-sm"> Resend</label>
                    <p className="text-gray text-xs"> Email delivery for reminders </p>
                </div>
                <div className="text-[10px] font-semibold py-[2px] px-[8px] rounded-full capitalize bg-green-badge-bg text-green-badge"> Connected </div>
            </div>
            <div className="bg-surface-border h-[1px] w-full"></div>
            <div className="flex flex-row justify-between items-center py-4 px-5">
                <div>
                    <label className="text-sm"> Plan</label>
                    <p className="text-gray text-xs"> You're on the free tier </p>
                </div>
                <div className="text-[10px] font-semibold py-[2px] px-[8px] rounded-full capitalize bg-yellow-badge-bg text-yellow-badge"> Free </div>
            </div>
        </section>
    )
}

function DangerZoneSettings() {

    const {setOpen, setContent} = useModal()

    function handleDeleteAllApplications() {
        setContent(<PopUpDeleteModal onClose={() => setOpen(false)} onConfirm={deleteAllApplicationFunc} label={"Delete all applications?"} body={"This will permanently delete all applications."}/>)
        setOpen(true)
    }

    async function deleteAllApplicationFunc() {
        await deleteAllApplications()
        setOpen(false)
    }

    function handleDeleteUserAccount() {
        setContent(<PopUpDeleteModal onClose={() => setOpen(false)} onConfirm={deleteUserAccountFunc} label={"Delete Account?"} body={"This will permanently delete your account and all associated data, including your profile, settings, and history."}/>)
        setOpen(true)
    }

    async function deleteUserAccountFunc() {
        await deleteUserAccount()
        setOpen(false)
    }

    return (
        <section className="flex flex-col bg-white w-[50vw] rounded-xl border border-surface-border">
            <header className="flex flex-col py-4 px-5">
                <h2 className="text-sm font-semibold"> Danger Zone  </h2>
                <h3 className="text-gray text-xs"> Irreversible actions </h3>
            </header>
            <div className="bg-surface-border h-[1px] w-full"></div>
            <div className="flex flex-row justify-between items-center py-4 px-5">
                <div>
                    <label className="text-sm"> Delete all applications </label>
                    <p className="text-gray text-xs"> Permanently removes all your job data </p>
                </div>
                <ButtonIcon label={"Delete all"} onClick={handleDeleteAllApplications} className="text-delete-main font-semibold px-4 py-2 border border-delete-border transition hover:bg-delete-bg"/>
            </div>
            <div className="bg-surface-border h-[1px] w-full"></div>
            <div className="flex flex-row justify-between items-center py-4 px-5">
                <div>
                    <label className="text-sm"> Delete account </label>
                    <p className="text-gray text-xs"> Permanently deletes your account and all data </p>
                </div>
                <ButtonIcon label={"Delete account"} onClick={handleDeleteUserAccount} className="text-delete-main font-semibold px-4 py-2 border border-delete-border transition hover:bg-delete-bg"/>
            </div>
        </section>
    )
}

// ========== Page Components ==========

function SimpleSkeletonLoader(){
    return (
        <div className="animate-pulse flex flex-col col-span-5 px-8 py-12 gap-y-8 h-screen overflow-y-auto">
            <div className="h-5 bg-gray-200 rounded w-[25vw]"></div>
            <div className="h-60 bg-gray-200 rounded w-[50vw]"></div>
            <div className="h-60 bg-gray-200 rounded w-[50vw]"></div>
            <div className="h-60 bg-gray-200 rounded w-[50vw]"></div>
            <div className="h-60 bg-gray-200 rounded w-[50vw]"></div>
            <div className="h-60 bg-gray-200 rounded w-[50vw]"></div>
        </div>
    )
}

function PopUpDeleteModal({onClose, onConfirm, label, body} : ModalContentProps) {
    return (
        <div className="flex flex-col bg-white h-auto w-[25vw] p-6 gap-y-4 rounded-xl bg-white border border-surface-border"> 
            <div className="p-2 bg-delete-bg border border-delete-border text-delete-main rounded-md w-fit">
                <IconComponent icon={OctagonAlert} className="" size={20} rounded-xl/>
            </div>
            <h2 className={`font-bold ${robotoCondensed}`}> {label} </h2>
            <p className="leading-relaxed text-xs"> {body} This action cannot be undone. </p>
            <div className="flex flex-row justify-end gap-x-4">
                <ButtonIcon onClick={onClose} label="Cancel" className="px-4 py-2 font-semibold border text-gray border-surface-border"/>
                <ButtonIcon onClick={onConfirm} label="Yes, delete it" className="px-4 py-2 text-white bg-delete-main font-semibold"/>
            </div>
        </div>
    )
}

