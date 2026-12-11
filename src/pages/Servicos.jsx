import { useEffect, useState } from 'react';
import { Alert, App, Button, Form, Input, InputNumber, Modal, Popconfirm, Select, Space, Table, Typography } from 'antd';
import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import { servicoDAO } from '../daos/ServicoDAO.js';
import { agendamentoDAO } from '../daos/AgendamentoDAO.js';
import { prestadorDAO } from '../daos/PrestadorDAO.js';
import { formatarMoeda } from '../utils/formatadores.js';

export default function Servicos() {
  const { message } = App.useApp();
  const [form] = Form.useForm();
  const [servicos, setServicos] = useState([]);
  const [prestadores, setPrestadores] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [aberto, setAberto] = useState(false);
  const [editando, setEditando] = useState(null);
  const [filtroPrestador, setFiltroPrestador] = useState(null);

  async function carregar() {
    setCarregando(true);
    const [listaServicos, listaPrestadores] = await Promise.all([servicoDAO.listar(), prestadorDAO.listar()]);
    setServicos(listaServicos);
    setPrestadores(listaPrestadores);
    setCarregando(false);
  }

  useEffect(() => {
    carregar();
  }, []);

  // Relacionamento: nome do prestador a partir do prestadorId
  const nomePrestador = (id) => prestadores.find((p) => p.id === id)?.nomeProfissional || '(prestador removido)';

  function abrirNovo() {
    setEditando(null);
    form.resetFields();
    form.setFieldsValue({ duracaoMinutos: 60, prestadorId: filtroPrestador ?? undefined });
    setAberto(true);
  }

  function abrirEdicao(registro) {
    setEditando(registro);
    form.setFieldsValue(registro);
    setAberto(true);
  }

  async function salvar(valores) {
    setSalvando(true);
    try {
      if (editando) {
        await servicoDAO.atualizar(editando.id, valores);
        message.success('Serviço atualizado com sucesso.');
      } else {
        await servicoDAO.criar(valores);
        message.success('Serviço cadastrado com sucesso.');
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
    // Integridade referencial: não exclui serviço que já foi agendado
    const agendamentos = await agendamentoDAO.listarPorServico(registro.id);
    if (agendamentos.length > 0) {
      message.warning(
        `Não é possível excluir: o serviço "${registro.nome}" possui ${agendamentos.length} agendamento(s). Exclua os agendamentos primeiro.`
      );
      return;
    }
    await servicoDAO.excluir(registro.id);
    message.success('Serviço excluído.');
    await carregar();
  }

  const filtrados = servicos.filter((s) => filtroPrestador == null || s.prestadorId === filtroPrestador);

  const colunas = [
    { title: 'Serviço', dataIndex: 'nome', sorter: (a, b) => a.nome.localeCompare(b.nome) },
    { title: 'Prestador', dataIndex: 'prestadorId', render: nomePrestador },
    { title: 'Duração', dataIndex: 'duracaoMinutos', render: (m) => `${m} min`, responsive: ['md'] },
    { title: 'Valor', dataIndex: 'valor', render: formatarMoeda, sorter: (a, b) => a.valor - b.valor },
    {
      title: 'Ações',
      key: 'acoes',
      render: (_, registro) => (
        <Space>
          <Button icon={<EditOutlined />} onClick={() => abrirEdicao(registro)} aria-label={`Editar ${registro.nome}`} />
          <Popconfirm
            title="Excluir serviço?"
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
        <Typography.Title level={3} style={{ margin: 0 }}>Serviços</Typography.Title>
        <Space wrap>
          <Select
            allowClear
            placeholder="Filtrar por prestador"
            style={{ width: 240 }}
            value={filtroPrestador}
            onChange={(valor) => setFiltroPrestador(valor ?? null)}
            options={prestadores.map((p) => ({ value: p.id, label: p.nomeProfissional }))}
          />
          <Button type="primary" icon={<PlusOutlined />} onClick={abrirNovo} disabled={prestadores.length === 0}>
            Novo serviço
          </Button>
        </Space>
      </Space>

      {prestadores.length === 0 && !carregando && (
        <Alert
          type="warning"
          showIcon
          style={{ marginBottom: 16 }}
          message="Cadastre ao menos um prestador antes de criar serviços."
        />
      )}

      <Table
        rowKey="id"
        columns={colunas}
        dataSource={filtrados}
        loading={carregando}
        pagination={{ pageSize: 8, hideOnSinglePage: true }}
        locale={{ emptyText: 'Nenhum serviço cadastrado.' }}
        scroll={{ x: true }}
      />

      <Modal
        title={editando ? 'Editar serviço' : 'Novo serviço'}
        open={aberto}
        onCancel={() => setAberto(false)}
        onOk={() => form.submit()}
        okText="Salvar"
        cancelText="Cancelar"
        confirmLoading={salvando}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={salvar} requiredMark="optional">
          <Form.Item label="Prestador" name="prestadorId" rules={[{ required: true, message: 'Campo obrigatório.' }]}>
            <Select
              placeholder="Selecione o prestador"
              options={prestadores.map((p) => ({ value: p.id, label: p.nomeProfissional }))}
            />
          </Form.Item>

          <Form.Item label="Nome do serviço" name="nome" rules={[{ required: true, message: 'Campo obrigatório.' }]}>
            <Input placeholder="Ex.: Troca de chuveiro" />
          </Form.Item>

          <Form.Item label="Descrição" name="descricao">
            <Input.TextArea rows={3} />
          </Form.Item>

          <Form.Item
            label="Duração (minutos)"
            name="duracaoMinutos"
            rules={[{ required: true, message: 'Campo obrigatório.' }]}
          >
            <InputNumber min={15} step={15} style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item
            label="Valor (R$)"
            name="valor"
            rules={[
              { required: true, message: 'Campo obrigatório.' },
              { type: 'number', min: 0.01, message: 'O valor mínimo é R$ 0,01.' },
            ]}
          >
            <InputNumber min={0} step={10} precision={2} decimalSeparator="," style={{ width: '100%' }} prefix="R$" />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
