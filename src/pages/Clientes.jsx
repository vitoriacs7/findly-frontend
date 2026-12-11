import { useEffect, useState } from 'react';
import { App, Button, DatePicker, Form, Input, Modal, Popconfirm, Select, Space, Table, Typography } from 'antd';
import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { clienteDAO } from '../daos/ClienteDAO.js';
import { agendamentoDAO } from '../daos/AgendamentoDAO.js';
import { CIDADES } from '../models/prestador.js';
import { calcularIdade, regraCpf, regraNascimento, regraNome } from '../utils/validadores.js';
import { formatarCpf } from '../utils/formatadores.js';

export default function Clientes() {
  const { message } = App.useApp();
  const [form] = Form.useForm();
  const [clientes, setClientes] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [aberto, setAberto] = useState(false);
  const [editando, setEditando] = useState(null);
  const [busca, setBusca] = useState('');

  async function carregar() {
    setCarregando(true);
    setClientes(await clienteDAO.listar());
    setCarregando(false);
  }

  useEffect(() => {
    carregar();
  }, []);

  function abrirNovo() {
    setEditando(null);
    form.resetFields();
    setAberto(true);
  }

  function abrirEdicao(registro) {
    setEditando(registro);
    // O DatePicker trabalha com objetos dayjs; no banco guardamos texto (AAAA-MM-DD)
    form.setFieldsValue({ ...registro, dataNascimento: dayjs(registro.dataNascimento) });
    setAberto(true);
  }

  async function salvar(valores) {
    setSalvando(true);
    const dados = { ...valores, dataNascimento: valores.dataNascimento.format('YYYY-MM-DD') };
    try {
      if (editando) {
        await clienteDAO.atualizar(editando.id, dados);
        message.success('Cliente atualizado com sucesso.');
      } else {
        await clienteDAO.criar(dados);
        message.success('Cliente cadastrado com sucesso.');
      }
      setAberto(false);
      await carregar();
    } catch (erro) {
      message.error(erro.message || 'Não foi possível salvar.');
    } finally {
      setSalvando(false);
    }
  }

  async function excluir(registro) {
    // Integridade referencial: não exclui cliente que ainda tem agendamentos
    const agendamentos = await agendamentoDAO.listarPorCliente(registro.id);
    if (agendamentos.length > 0) {
      message.warning(
        `Não é possível excluir: ${registro.nome} possui ${agendamentos.length} agendamento(s). Exclua os agendamentos primeiro.`
      );
      return;
    }
    await clienteDAO.excluir(registro.id);
    message.success('Cliente excluído.');
    await carregar();
  }

  const filtrados = clientes.filter((c) =>
    `${c.nome} ${c.cpf} ${c.cidade}`.toLowerCase().includes(busca.toLowerCase())
  );

  const colunas = [
    { title: 'Nome', dataIndex: 'nome', sorter: (a, b) => a.nome.localeCompare(b.nome) },
    { title: 'CPF', dataIndex: 'cpf', responsive: ['md'] },
    { title: 'Idade', dataIndex: 'dataNascimento', render: (d) => `${calcularIdade(d)} anos`, responsive: ['md'] },
    { title: 'Cidade', dataIndex: 'cidade' },
    {
      title: 'Ações',
      key: 'acoes',
      render: (_, registro) => (
        <Space>
          <Button icon={<EditOutlined />} onClick={() => abrirEdicao(registro)} aria-label={`Editar ${registro.nome}`} />
          <Popconfirm
            title="Excluir cliente?"
            description="Esta ação não pode ser desfeita."
            okText="Excluir"
            cancelText="Cancelar"
            okButtonProps={{ danger: true }}
            onConfirm={() => excluir(registro)}
          >
            <Button danger icon={<DeleteOutlined />} aria-label={`Excluir ${registro.nome}`} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <>
      <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 16 }} wrap>
        <Typography.Title level={3} style={{ margin: 0 }}>Clientes</Typography.Title>
        <Space wrap>
          <Input.Search placeholder="Buscar por nome, CPF ou cidade" allowClear onChange={(e) => setBusca(e.target.value)} style={{ width: 260 }} />
          <Button type="primary" icon={<PlusOutlined />} onClick={abrirNovo}>Novo cliente</Button>
        </Space>
      </Space>

      <Table
        rowKey="id"
        columns={colunas}
        dataSource={filtrados}
        loading={carregando}
        pagination={{ pageSize: 8, hideOnSinglePage: true }}
        locale={{ emptyText: 'Nenhum cliente cadastrado.' }}
        scroll={{ x: true }}
      />

      <Modal
        title={editando ? 'Editar cliente' : 'Novo cliente'}
        open={aberto}
        onCancel={() => setAberto(false)}
        onOk={() => form.submit()}
        okText="Salvar"
        cancelText="Cancelar"
        confirmLoading={salvando}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={salvar} requiredMark="optional">
          <Form.Item label="Nome" name="nome" rules={[{ required: true, message: 'Campo obrigatório.' }, regraNome]}>
            <Input placeholder="Ex.: Maria Silva" />
          </Form.Item>

          <Form.Item
            label="CPF"
            name="cpf"
            rules={[{ required: true, message: 'Campo obrigatório.' }, regraCpf]}
            getValueFromEvent={(e) => formatarCpf(e.target.value)}
          >
            <Input placeholder="000.000.000-00" inputMode="numeric" />
          </Form.Item>

          <Form.Item
            label="Data de nascimento"
            name="dataNascimento"
            rules={[{ required: true, message: 'Campo obrigatório.' }, regraNascimento]}
          >
            <DatePicker format="DD/MM/YYYY" placeholder="dd/mm/aaaa" style={{ width: '100%' }} disabledDate={(d) => d && d.isAfter(dayjs())} />
          </Form.Item>

          <Form.Item label="Cidade" name="cidade" rules={[{ required: true, message: 'Campo obrigatório.' }]}>
            <Select placeholder="Selecione" options={CIDADES.map((c) => ({ value: c, label: c }))} />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
