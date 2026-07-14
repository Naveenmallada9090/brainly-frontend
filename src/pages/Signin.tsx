import { useRef, useState } from "react";
import { Input } from "../components/Input";
import { Button } from "../components/Button";
import { Logo } from "../icons/Logo";
import axios from "axios";
import { BACKEND_URL } from "../config";
import { useNavigate } from "react-router-dom";

export function Signin() {
    const usernameRef = useRef<HTMLInputElement>(null);
    const passwordRef = useRef<HTMLInputElement>(null);
    const [token, setToken] = useState<string | null>(null);
    const [loading, setLoading] = useState<boolean>(false);
    const navigate = useNavigate();

    async function signin() {
        const username = usernameRef.current?.value;
        console.log(usernameRef.current);
        const password = passwordRef.current?.value;
        if (!username || !password) {
            alert("Please enter username and password");
            return;
        }
        setLoading(true);
        try {
            const response = await axios.post(BACKEND_URL + "/api/v1/signin", {
                username,
                password
            });
            console.log("Signin response:", response);
            const jwt = response.data.token;
            console.log("Token received:", jwt);
            setToken(jwt);
            localStorage.setItem("token", jwt);
            alert("Signed in successfully!");
            navigate("/dashboard");
        } catch (err) {
            console.error(err);
            alert("Sign in failed");
        } finally {
            setLoading(false);
        }
    }
    return <div className="h-screen w-screen bg-fray-200 flex justify-center items-center">
        <div className="bg-white rounded-xl border min-w-48 p-8">
            <Input reference={usernameRef} placeholder="Username" />
            <Input reference={passwordRef} placeholder="Password" />
            <div className="flex justify-center pt-4">
                <Button onClick={signin} loading={loading} variant="primary" text="Signin" fullWidth={true} startIcon={<Logo />}/>
            </div> 

        </div>
    </div> 
}