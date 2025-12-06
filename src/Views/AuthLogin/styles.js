import styled from "styled-components";

export const Container = styled.div`
  width: 100vw;
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #060481ff 100%);
  display: flex;
  align-items: center;
  justify-content: center;
`;

export const LoginBox = styled.div`
  background-color: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  width: 100%;
  max-width: 300px;
`;

export const Header = styled.div`
  text-align: center;

`;

export const Title = styled.div`
  img{
    width: 120px;
 
  }

`;

export const Subtitle = styled.p`
  color: #718096;
  font-size: 16px;
  margin: 0;
`;

export const FormGroup = styled.div`
  margin-bottom: 20px;
`;

export const Label = styled.label`
  display: block;
  margin-bottom: 8px;
  color: #4a5568;
  font-size: 14px;
  font-weight: 500;
`;

export const Input = styled.input`
  width: 100%;
  padding: 12px 16px;
  border: 2px solid #e1e5e9;
  border-radius: 8px;
  font-size: 16px;
  box-sizing: border-box;
  outline: none;
  transition: border-color 0.3s ease;

  &:focus {
    border-color: #667eea;
  }
`;

export const Button = styled.button`
  width: 100%;
  padding: 12px;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  border: none;
  cursor: pointer;
  margin-bottom: 15px;
  transition: background-color 0.3s ease;
  color: white;

  background-color: ${({ disabled }) => (disabled ? "#ccc" : "#667eea")};

  &:hover {
    background-color: ${({ disabled }) => (disabled ? "#ccc" : "#5a67d8")};
  }
`;

export const ErrorMessage = styled.div`
  background-color: #fed7d7;
  color: #c53030;
  padding: 10px;
  border-radius: 6px;
  margin-bottom: 15px;
  font-size: 14px;
  text-align: center;
`;

export const ForgotPassword = styled.div`
  text-align: center;
`;

export const ForgotPasswordLink = styled.a`
  color: #667eea;
  font-size: 14px;
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }
`;

export const DemoInfo = styled.div`
  margin-top: 30px;
  padding: 15px;
  background-color: #f7fafc;
  border-radius: 8px;
  font-size: 12px;
  color: #718096;
  text-align: center;
`;