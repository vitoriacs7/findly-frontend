import { useEffect, useState } from 'react';
import { Card, Col, Row, Statistic, Table, Tag, Typography } from 'antd';
import dayjs from 'dayjs';
import { agendamentoDAO } from '../daos/AgendamentoDAO.js';
import { clienteDAO } from '../daos/ClienteDAO.js';
import { servicoDAO } from '../daos/ServicoDAO.js';
import { prestadorDAO } from '../daos/PrestadorDAO.js';
import { SITUACOES } from '../models/agendamento.js';
import { formatarMoeda } from '../utils/formatadores.js';

const soma = (lista, campo) => lista.reduce((total, item) => total + item[campo], 0);

export default function Relatorio() {
  const [linhas, setLinhas] = useState([]);
  const [totais, setTotais] = useState({ quantidade: 0, bruto: 0, comissao: 0 });
  const [clientes, setClientes] = useState([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    async function carregar() {
      const [agendamentos, cli, servicos, prestadores] = await Promise.all([
        agendamentoDAO.listar(),
        clienteDAO.listar(),
        servicoDAO.listar(),
        prestadorDAO.listar(),
      ]);
      setClientes(cli);

      // Junção: agendamento -> serviço -> prestador
      const porPrestador = prestadores.map((p) => {
        const idsServicos = servicos.filter((s) => s.prestadorId === p.id).map((s) => s.id);
        const itens = agendamentos.filter((a) => idsServicos.includes(a.servicoId));
        const validos = itens.filter((a) => a.situacao !== 'CANCELADO');
        return {
          id: p.id,
          prestador: p.nomeProfissional,
          total: itens.length,
          confirmados: itens.filter((a) => a.situacao === 'CONFIRMADO').length,
          concluidos: itens.filter((a) => a.situacao === 'CONCLUIDO').length,
          cancelados: itens.filter((a) => a.situacao === 'CANCELADO').length,
          bruto: soma(validos, 'valorServico'),
          comissao: soma(validos, 'comissao'),
          liquido: soma(validos, 'valorLiquido'),
          itens,
          servicos,
        };
      });

      const todosValidos = agendamentos.filter((a) => a.situacao !== 'CANCELADO');
      setTotais({
        quantidade: agendamentos.length,
        bruto: soma(todosValidos, 'valorServico'),
        comissao: soma(todosValidos, 'comissao'),
      });
      setLinhas(porPrestador);
      setCarregando(false);
    }
    carregar();
  }, []);

  const colunas = [
    { title: 'Prestador', dataIndex: 'prestador' },
    { title: 'Agendamentos', dataIndex: 'total', align: 'center' },
    { title: 'Confirmados', dataIndex: 'confirmados', align: 'center', responsive: ['md'] },
    { title: 'Concluídos', dataIndex: 'concluidos', align: 'center', responsive: ['md'] },
    { title: 'Cancelados', dataIndex: 'cancelados', align: 'center', responsive: ['md'] },
    { title: 'Bruto', dataIndex: 'bruto', render: formatarMoeda },
    { title: 'Comissão (10%)', dataIndex: 'comissao', render: formatarMoeda, responsive: ['lg'] },
    { title: 'Líquido', dataIndex: 'liquido', render: formatarMoeda, responsive: ['lg'] },
  ];

  const colunasDetalhe = (servicos) => [
    { title: 'Cliente', render: (_, a) => clientes.find((c) => c.id === a.clienteId)?.nome || '(removido)' },
    { title: 'Serviço', render: (_, a) => servicos.find((s) => s.id === a.servicoId)?.nome || '(removido)' },
    { title: 'Data e hora', render: (_, a) => dayjs(`${a.data}T${a.hora}`).format('DD/MM/YYYY [às] HH:mm') },
    { title: 'Valor', dataIndex: 'valorServico', render: formatarMoeda },
    {
      title: 'Situação',
      dataIndex: 'situacao',
      render: (v) => {
        const info = SITUACOES.find((s) => s.value === v);
        return <Tag color={info?.cor}>{info?.label}</Tag>;
      },
    },
  ];

  return (
    <>
      <Typography.Title level={3}>Relatório: agendamentos por prestador</Typography.Title>
      <Typography.Paragraph type="secondary">
        Os valores consideram agendamentos confirmados e concluídos (cancelados não entram no faturamento).
      </Typography.Paragraph>

      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={24} md={8}>
          <Card><Statistic title="Total de agendamentos" value={totais.quantidade} /></Card>
        </Col>
        <Col xs={24} md={8}>
          <Card><Statistic title="Valor bruto" value={totais.bruto} precision={2} prefix="R$" /></Card>
        </Col>
        <Col xs={24} md={8}>
          <Card><Statistic title="Comissão da plataforma" value={totais.comissao} precision={2} prefix="R$" /></Card>
        </Col>
      </Row>

      <Table
        rowKey="id"
        columns={colunas}
        dataSource={linhas}
        loading={carregando}
        pagination={false}
        scroll={{ x: true }}
        expandable={{
          rowExpandable: (linha) => linha.itens.length > 0,
          expandedRowRender: (linha) => (
            <Table
              rowKey="id"
              size="small"
              pagination={false}
              columns={colunasDetalhe(linha.servicos)}
              dataSource={linha.itens}
              scroll={{ x: true }}
            />
          ),
        }}
      />
    </>
  );
}
