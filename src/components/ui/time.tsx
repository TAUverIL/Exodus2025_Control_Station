import { useEffect, useState } from "react";
import { LucideClock } from "lucide-react";

const Time = () => {
  const [time, setTime] = useState({
    minutes: new Date().getMinutes(),
    hours: new Date().getHours(),
    seconds: new Date().getSeconds(),
  });

  useEffect(() => {
    const intervalId = setInterval(() => {
      const date = new Date();
      setTime({
        minutes: date.getMinutes(),
        hours: date.getHours(),
        seconds: date.getSeconds(),
      });
    }, 1000);

    return () => clearInterval(intervalId);
  }, []);

  const convertToTwoDigit = (number: number) => {
    return number.toLocaleString("en-US", {
      minimumIntegerDigits: 2,
    });
  };

  return (
    <div
      className={"flex flex-row items-center justify-center gap-2 select-none"}
    >
      <div className="text-sm">
        <span>{convertToTwoDigit(time.hours)}:</span>
        <span>{convertToTwoDigit(time.minutes)}:</span>
        <span>{convertToTwoDigit(time.seconds)}</span>
      </div>
      <LucideClock className={"text-neutral-500"} size={15} />
    </div>
  );
};

export default Time;
