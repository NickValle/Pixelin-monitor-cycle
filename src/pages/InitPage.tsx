import Bubble from "../components/Bubble";
import { ButtonsPixel } from "../components/ButtonsPixel";
import {useNavigate} from "react-router-dom";

export default function InitPage() {
    const navigate = useNavigate();

    function irPraLogin() {
        const som = new Audio("https://suvbdbxxhxchujhrpgyf.supabase.co/storage/v1/object/public/sounds/freesound_crunchpixstudio-button-394464.mp3");
        som.play();

        setTimeout(() => {
            navigate("/login");
        }, 300);
    }

    return (
        <main className="min-h-screen bg-[#FFB5C6] flex items-center justify-center">
            <div className="text-center ">
                <img src="https://suvbdbxxhxchujhrpgyf.supabase.co/storage/v1/object/public/icons/flor-rosa.svg" alt="Logo" className="w-20 lg:w-50 mx-auto" />
                <div className="pt-8 pb-8">
                    <Bubble />
                </div>
                <div onClick={irPraLogin}>
                    <ButtonsPixel text="PLAY" />
                </div>
            </div>
        </main>
    )
}