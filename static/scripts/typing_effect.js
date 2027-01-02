const phrases=[
     { text: "Célio F. Kelly", colorClass: "text-gradient" },
     { text: "a Full-Stack Developer", colorClass: "text-role" }
   ];

   const typeSpeed= 140;
   const delSpeed= 80;
   const initDelay= 1700;
   const pauseDuration= 3000;
   const textEl= document.getElementById("name_role");
   const cursorEl= document.getElementById("cursor");
   textEl.textContent= "";

   let phraseIndex= 0;
   let charIndex= 0;
   let isDel= false;

   function typeLoop(){
     const curPhrase= phrases[phraseIndex];

     textEl.className= curPhrase.colorClass;
     cursorEl.className= `cursor ${curPhrase.colorClass}`;

     if(!isDel){
       textEl.textContent= curPhrase.text.substring(0, charIndex + 1);
       charIndex++;

       if(charIndex === curPhrase.text.length){
         isDel= true;
         setTimeout(typeLoop, pauseDuration);
         return;
       }
       setTimeout(typeLoop, typeSpeed);
    }else{
      textEl.textContent= curPhrase.text.substring(0, charIndex - 1);
      charIndex--;

      if(charIndex === 0){
        isDel= false;
        phraseIndex= (phraseIndex + 1) % phrases.length;
        setTimeout(typeLoop, 400);
      return;
    }
    setTimeout(typeLoop, delSpeed);
  }
}

window.addEventListener("DOMContentLoaded", () => {
  setTimeout(typeLoop, initDelay);
});
