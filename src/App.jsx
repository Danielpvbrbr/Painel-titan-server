import { useContext, useState } from 'react'
import Home from './Views/Home'
import Login from './Views/AuthLogin'
import { AuthContext } from './Context/AuthContext'

export default function App() {
  const { rtAtivo, setRtAtivo ,auth} = useContext(AuthContext)

  const routerActive = () => {
    switch (rtAtivo) {
      case "Home": return <Home />
    }
  }

  return (
    <>
      {auth ?
        routerActive()
        :
        <Login />
      }
    </>
  )
}

