type Props = {
  text: string;
};

export function ButtonsPixel({ text }: Props) {
  return (
    <button className="hover:cursor-pointer text-white titulos border-4 rounded-lg border-black py-2 px-8 bg-[#FF4A7F] shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
      {text}
    </button>
  );
}