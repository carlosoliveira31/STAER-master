import styled from "styled-components";

export const Sidebar = styled.div`
  position: fixed;
  top: 0;
  right: 0;
  width: 400px; /* Largura fixa no PC */
  height: 100vh;
  background-color: #ffffff;
  box-shadow: -2px 0 5px rgba(0, 0, 0, 0.1);
  overflow-y: auto;
  z-index: 1500;
  padding: 20px;
  color: #333333;
  
  /* Transição suave para abrir/fechar */
  transition: transform 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  
  /* Se a prop 'isOpen' for falsa, empurra a barra para fora do ecrã */
  transform: ${(props) => (props.isOpen ? "translateX(0)" : "translateX(100%)")};

  @media (max-width: 768px) {
    width: 85vw; /* No telemóvel ocupa 85% da largura */
    padding-top: 80px; /* Dá espaço para o botão no topo */
  }
`;

export const ResizeImage = styled.button`
  position: fixed;
  top: 25px;
  /* O botão move-se junto com a barra. Se fechada, fica no canto da janela */
  right: ${(props) => (props.isOpen ? "410px" : "10px")};
  
  width: 45px;
  height: 45px;
  cursor: pointer;
  z-index: 1600; 
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #007bff;
  border: none;
  border-radius: 50%;
  box-shadow: 0 4px 10px rgba(0,0,0,0.3);
  transition: all 0.4s ease;

  img {
    width: 25px;
    height: 25px;
    filter: invert(1);
    /* Roda o ícone conforme o estado */
    transform: ${(props) => (props.isOpen ? "rotate(0deg)" : "rotate(180deg)")};
  }

  @media (max-width: 768px) {
    right: ${(props) => (props.isOpen ? "calc(85vw + 10px)" : "15px")};
  }
`;

export const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  margin-top: 20px;
  
  th, td {
    border: 1px solid #dddddd;
    padding: 10px;
    text-align: left;
    font-size: 13px;
  }
  th { background-color: #f8f9fa; }
  tr:hover { background-color: #f1f1f1; cursor: pointer; }
`;