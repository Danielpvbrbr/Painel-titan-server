import { useContext, useState } from "react";
import {
  Container,
  LoginBox,
  Header,
  Title,
  Subtitle,
  FormGroup,
  Label, Input,
  Button,
  ErrorMessage,
  ForgotPassword,
  ForgotPasswordLink,
  DemoInfo
} from "./styles";
import { AuthContext } from "../../Context/AuthContext";
import logo from "../../../public/logo.png"
export default function AuthLogin() {
  const { login } = useContext(AuthContext);
  const [formData, setFormData] = useState({ user: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState("")
  const [pass, setPass] = useState("")
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (!user || !pass) {
      setError("Por favor, preencha todos os campos");
      setLoading(false);
      return;
    }

    const res = await login({ user: user, pass: pass });

    if (res.error) {
      setError(res.error)
      setLoading(false)
    }

  };

  return (
    <Container>
      <LoginBox>
        <Header>
          <Title>
            <img src={logo} />
          </Title>
        </Header>

        <form onSubmit={handleSubmit}>
          {error && <ErrorMessage>{error}</ErrorMessage>}

          <FormGroup>
            <Label>Usuário</Label>
            <Input
              type="user"
              name="user"
              placeholder="Digite seu usuário"
              value={user}
              onChange={e => setUser(e.target.value)}
              maxLength={10}
              required
            />
          </FormGroup>

          <FormGroup>
            <Label>Senha</Label>
            <Input
              type="password"
              name="password"
              placeholder="Digite sua senha"
              value={pass}
              onChange={e => setPass(e.target.value)}
              maxLength={10}
              required
            />
          </FormGroup>

          <Button type="submit" disabled={loading}>
            {loading ? "Entrando..." : "Entrar"}
          </Button>

          {/* <ForgotPassword>
            <ForgotPasswordLink href="#">
              Esqueceu sua senha?
            </ForgotPasswordLink>
          </ForgotPassword> */}
        </form>
        {/* 
        <DemoInfo>ToraSys</DemoInfo> */}
      </LoginBox>
    </Container>
  );
}
