type InputProps = {
    type: string;
    placeholder: string;
    value: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    required?: boolean;
};

export default function Input({ type, placeholder, value, onChange, required }: InputProps) {
    return ( 
        <input 
            type={type} 
            placeholder={placeholder} 
            value={value}
            onChange={onChange}
            required={required}
            className=" titulos border-4 rounded-lg border-black py-2 px-4 lg:py-2 lg:px-8 bg-white shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]" 
        />
    )
}
