import { useState, useEffect, useContext } from "react";
import {
  Container,
  Box,
  Header,
  HeaderTitle,
  Action,
  ActionText,
  ActionButton,
  BxAction,
  SearchInput,
  FilterSelect,
  TicketsContainer,
} from "./styles";
import { AuthContext } from "../../Context/AuthContext";

export default function Home() {
  const { auth, logout, getUsers } = useContext(AuthContext);
  const [searchCode, setSearchCode] = useState("");
  const [filterStatus, setFilterStatus] = useState("pendente");

  const [users, setUsers] = useState([]);

  useEffect(() => {
    const run = async () => {
      const res = await getUsers();
      console.log(res)
      setUsers(res)
    };
    run();
  }, []);

  return (
    <Container>
      <Box>
        <Header>
          <HeaderTitle>Gerenciador de Contas</HeaderTitle>
          <Action>
            <ActionText>{auth?.NOME_USUARIO}</ActionText>
            <ActionButton onClick={logout}>Desconectar</ActionButton>
          </Action>
        </Header>

        <BxAction>
          <SearchInput
            placeholder="Pesquisar..."
            type="search"
            value={searchCode}
            onChange={(e) => setSearchCode(e.target.value)}
          />
          <FilterSelect value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="todos">Todos</option>
          </FilterSelect>
        </BxAction>

        <TicketsContainer>

        </TicketsContainer>
      </Box>
    </Container >
  );
}
