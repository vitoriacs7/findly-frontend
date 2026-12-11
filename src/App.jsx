import { useState } from 'react';
import { Layout, Menu, Typography } from 'antd';
import {
  TeamOutlined,
  UserOutlined,
  ToolOutlined,
  CalendarOutlined,
  BarChartOutlined,
} from '@ant-design/icons';
import { Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { gradiente } from './theme.js';
import Prestadores from './pages/Prestadores.jsx';
import Clientes from './pages/Clientes.jsx';
import Servicos from './pages/Servicos.jsx';
import Agendamentos from './pages/Agendamentos.jsx';
import Relatorio from './pages/Relatorio.jsx';

const { Header, Sider, Content, Footer } = Layout;

const itensMenu = [
  { key: '/prestadores', icon: <TeamOutlined />, label: 'Prestadores' },
  { key: '/clientes', icon: <UserOutlined />, label: 'Clientes' },
  { key: '/servicos', icon: <ToolOutlined />, label: 'Serviços' },
  { key: '/agendamentos', icon: <CalendarOutlined />, label: 'Agendamentos' },
  { key: '/relatorio', icon: <BarChartOutlined />, label: 'Relatório' },
];

export default function App() {
  const [recolhido, setRecolhido] = useState(false);
  const navegar = useNavigate();
  const { pathname } = useLocation();

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        breakpoint="lg"
        collapsedWidth={0}
        collapsed={recolhido}
        onCollapse={setRecolhido}
        width={220}
        style={{ background: '#0F172A' }}
      >
        <div
          style={{
            margin: 16,
            padding: '10px 0',
            borderRadius: 10,
            background: gradiente,
            color: '#fff',
            textAlign: 'center',
            fontWeight: 700,
            fontSize: 20,
            letterSpacing: 1,
          }}
        >
          Findly
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[pathname]}
          items={itensMenu}
          onClick={({ key }) => navegar(key)}
          style={{ background: 'transparent' }}
        />
      </Sider>

      <Layout>
        <Header
          style={{
            background: '#fff',
            padding: '0 24px',
            display: 'flex',
            alignItems: 'center',
            borderBottom: '1px solid #E2E8F0',
          }}
        >
          <Typography.Text strong style={{ fontSize: 16 }}>
            Plataforma para prestadores de serviços
          </Typography.Text>
        </Header>

        <Content style={{ margin: 16 }}>
          <div style={{ background: '#fff', padding: 24, borderRadius: 12, minHeight: 360 }}>
            <Routes>
              <Route path="/" element={<Navigate to="/prestadores" replace />} />
              <Route path="/prestadores" element={<Prestadores />} />
              <Route path="/clientes" element={<Clientes />} />
              <Route path="/servicos" element={<Servicos />} />
              <Route path="/agendamentos" element={<Agendamentos />} />
              <Route path="/relatorio" element={<Relatorio />} />
            </Routes>
          </div>
        </Content>

        <Footer style={{ textAlign: 'center', color: '#64748B' }}>
          Findly · Projeto acadêmico · Dados fictícios
        </Footer>
      </Layout>
    </Layout>
  );
}
