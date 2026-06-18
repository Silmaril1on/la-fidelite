import React from "react";

const CardContainer = ({ children, className, onClick }) => {
  return (
    <div onClick={onClick} className={`${className} rounded-md p-3`}>
      {children}
    </div>
  );
};

export default CardContainer;
