import styled from "styled-components";

export const Container = styled.div`
  width: 100vw;
  height: 100vh;
  background-color: #f5f5f5;
  display: flex;
  justify-content: center;
`;

export const Box = styled.div`
  width: 90%;
  background-color: #f5f5f5;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  height: 100%; 
`;

export const Header = styled.div`
  padding: 20px;
  background-color: #2e45acff;
  color: white;
  display: flex;
  justify-content: space-between;
  align-items: center;
  position: sticky;
  top: 0;
  z-index: 10; 
`;

export const HeaderTitle = styled.h4`
  margin: 0;
  font-size: 20px;
`;

export const Action = styled.div`
  display: flex;
  align-items: center;
  gap: 15px;
`;

export const ActionText = styled.p`
  margin: 0;
  font-size: 16px;
`;

export const ActionButton = styled.button`
  background-color: rgba(255, 255, 255, 0.2);
  border: none;
  color: white;
  padding: 8px 16px;
  border-radius: 6px;
  cursor: pointer;
  transition: background-color 0.3s ease;

  &:hover {
    background-color: rgba(255, 255, 255, 0.3);
  }
`;

export const BxAction = styled.div`
  padding: 20px;
  display: flex;
  gap: 15px;
  border-bottom: 1px solid #e2e8f0;
  align-items: center;
  flex-wrap: wrap;

  position: sticky;
  top: 72px; 
  background-color: #f5f5f5;
  z-index: 9;
`;

export const SearchInput = styled.input`
  padding: 12px 16px;
  border: 2px solid #e2e8f0;
  color: #252424ff;
  background-color: #ffff;
  border-radius: 8px;
  font-size: 16px;
  min-width: 200px;
  flex: 1;
  outline: none;
  transition: border-color 0.3s ease;

  &:focus {
    border-color: #667eea;
  }
`;

export const FilterSelect = styled.select`
  padding: 12px 16px;
  border: 2px solid #e2e8f0;
  color: #252424ff;
  border-radius: 8px;
  font-size: 16px;
  background-color: white;
  cursor: pointer;
  outline: none;
  transition: border-color 0.3s ease;

  &:focus {
    border-color: #667eea;
  }
`;

export const TicketsContainer = styled.div`
  flex: 1;
  padding: 20px;
  overflow-y: auto;
`;

