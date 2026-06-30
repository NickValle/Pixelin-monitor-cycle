import Input from "../components/Input";
import {useNavigate} from "react-router-dom";
import { supabase } from "../supabase/supabase";
import {useState} from "react";
import { ButtonsPixel } from "../components/ButtonsPixel";

export default function Register() {
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [mensagem, setMensagem] = useState("");

    async function cadastrarUsuario(e: React.FormEvent) {
        e.preventDefault();
        setMensagem("Cadastrando...");

        const {error} = await supabase.auth.signUp({
            email: email.trim(),
            password: password,
        })

        if (error) {
            const msg = error.message.toLowerCase();
            if (msg.includes("already registered") || msg.includes("already exists") || msg.includes("email already taken")) {
                setMensagem("Email já cadastrado! Tente outro email.");
            } else if (msg.includes("password") && msg.includes("character")) {
                setMensagem("Senha muito curta! Use pelo menos 6 caracteres.");
            } else {
                setMensagem(`Erro: ${error.message}`);
            }
        } else {
            setMensagem("Cadastro deu bom!");
            setTimeout(() => {
            navigate("/questions");
        }, 1000);
        }

        
    }

    function irPraLogin() {
        const som = new Audio("https://suvbdbxxhxchujhrpgyf.supabase.co/storage/v1/object/public/sounds/freesound_crunchpixstudio-button-394464.mp3");
        som.play();
        setTimeout(() => {
            navigate("/login");
        }, 300);
    }

    return (
        <main className="min-h-screen bg-[#FFB5C6] flex items-center justify-center p-10">
            <div className="text-center w-full lg:max-w-md">
                <img src="https://suvbdbxxhxchujhrpgyf.supabase.co/storage/v1/object/public/icons/balao-registro.svg" alt="" className="w-70 md:80 lg:w-100 mx-auto mb-8 lg:mb-20 dynamic-logo" />
                <div className="p-4 rounded-t-lg flex items-center justify-between border-3 border-black bg-[#FF4A7F] shadow-[10px_10px_0px_0px_rgba(0,0,0,1)] md:shadow-[20px_20px_0px_0px_rgba(0,0,0,1)]">
                    <span className="titulos text-base md:text-lg text-black">Register</span>
                    <img src="https://suvbdbxxhxchujhrpgyf.supabase.co/storage/v1/object/public/icons/botoes-win.svg" alt="" className="w-20" />
                </div>
                <form onSubmit={cadastrarUsuario} className="bg-white p-6 border-3 rounded-b-lg grid grid-cols-1 gap-6 text-center border-black shadow-[10px_10px_0px_0px_rgba(0,0,0,1)] md:shadow-[20px_20px_0px_0px_rgba(0,0,0,1)]">
                    <Input 
                        type="email" 
                        placeholder="INSIRA SEU EMAIL" 
                        value={email} 
                        onChange={(e) => setEmail(e.target.value)} 
                        required
                    />
                    <Input 
                        type="password" 
                        placeholder="INSIRA SUA SENHA" 
                        value={password} 
                        onChange={(e) => setPassword(e.target.value)} 
                        required
                    />
                    <ButtonsPixel type="submit" text="CADASTRAR"/>
                </form>

                {mensagem && <p className="text-[#FF4A7F] mt-4 text-lg font-semibold">{mensagem}</p>}

                <p className="text-white titulos mt-8 text-xs md:text-sm word-break px-2">
                    CASO JA TENHA UMA CONTA, CLIQUE NO <span className="text-[#FF4A7F] cursor-pointer hover:transition-transform hover:active:scale-95" onClick={irPraLogin}>CORACAO</span> PARA SE LOGAR
                </p>
                <img src="https://suvbdbxxhxchujhrpgyf.supabase.co/storage/v1/object/public/icons/coracao-rosa.svg" alt="coracao" onClick={irPraLogin} className="w-12 md:w-16 mt-4 mx-auto cursor-pointer hover:transition-transform hover:active:scale-95" />

                {mensagem && <p className="text-[#FF4A7F] mt-4 text-sm lg:text-lg font-semibold">{mensagem}</p>}
            </div>
        </main>
    )
}