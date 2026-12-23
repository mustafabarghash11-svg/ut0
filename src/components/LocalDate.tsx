import {useEffect,useState} from "react";
export function LocalDate({value,dateOnly=false}:{value:string;dateOnly?:boolean}){
 const fallback=Number.isNaN(new Date(value).getTime())?"—":value.slice(0,dateOnly?10:16).replace("T"," ");
 const [label,setLabel]=useState(fallback);
 useEffect(()=>{const date=new Date(value);setLabel(Number.isNaN(date.getTime())?"—":dateOnly?date.toLocaleDateString("ar"):date.toLocaleString("ar"));},[value,dateOnly]);
 return <time dateTime={value}>{label}</time>;
}
