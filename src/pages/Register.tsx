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

        const {data, error} = await supabase.auth.signUp({
            email: email.trim(),
            password: password,
        })

        if (error) {
            if (error.message.includes("already exists") || error.status === 422) {
                setMensagem("Email já cadastrado! Tente outro email.");
            } else {
                setMensagem(`Erro do Supabase: ${error.message}`);
            }
        } else {
            setMensagem("Cadastro deu bom!");
            setTimeout(() => {
            navigate("/home");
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
        <main className="min-h-screen bg-[#FFB5C6] flex items-center justify-center">
            <div className="text-center max-w-md">
                <img src="https://suvbdbxxhxchujhrpgyf.supabase.co/storage/v1/object/public/icons/balao-registro.svg" alt="Logo" className="w-100 mx-auto mb-20" />
                <div className="p-4 rounded-t-lg grid grid-cols-2 gap-50 border-4 border-black bg-[#FF4A7F] shadow-[20px_20px_0px_0px_rgba(0,0,0,1)]">
                    <span className="titulos text-lg text-black">Register</span>
                    <img src="https://suvbdbxxhxchujhrpgyf.supabase.co/storage/v1/object/public/icons/botoes-win.svg" alt="" className="" />
                </div>
                <form onSubmit={cadastrarUsuario} className="bg-white p-10 border-3 rounded-b-lg grid grid-cols-1 text-center border-black shadow-[20px_20px_0px_0px_rgba(0,0,0,1)]">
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

                <p className="text-white titulos mt-16 word-break">
                    CASO JA TENHA UMA CONTA, CLIQUE NO CORACAO PARA SE LOGAR
                </p>
                <img src="https://suvbdbxxhxchujhrpgyf.supabase.co/storage/v1/object/public/icons/coracao-rosa.svg" alt="coracao" onClick={irPraLogin} className="w-16 mt-4 mx-auto cursor-pointer" />
            </div>
        </main>
    )
}