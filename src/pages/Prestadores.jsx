import { useEffect, useState } from 'react';
import {
  App,
  Button,
  Form,
  Input,
  Modal,
  Popconfirm,
  Select,
  Space,
  Table,
  Tag,
  Typography,
} from 'antd';
import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import { prestadorDAO } from '../daos/PrestadorDAO.js';
import { servicoDAO } from '../daos/ServicoDAO.js';
import { regraNome } from '../utils/validadores.js';
import {
  CIDADES,
  LOCAIS_ATENDIMENTO,
  PLANOS,
  TIPOS_SERVICO,
} from '../models/prestador.js';

const rotuloLocal = (valor) => LOCAIS_ATENDIMENTO.find((l) => l.value === valor)?.label || valor;
const planoInfo = (valor) => PLANOS.find((p) => p.value === valor);

export default function Prestadores() {
  const { message } = App.useApp();
  const [form] = Form.useForm();
  const [prestadores, setPrestadores] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [aberto, setAberto] = useState(false);
  const [editando, setEditando] = useState(null); 
  const [busca, setBusca] = useState('');

  async function carregar() {
    setCarregando(true);
    setPrestadores(await prestadorDAO.listar());
    setCarregando(false);
  }

  useEffect(() => {
    carregar();
  }, []);

  function abrirNovo() {
    setEditando(null);
    form.resetFields();
    form.setFieldsValue({ localAtendimento: 'DOMICILIO', plano: 'SIMPLE' });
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
        await prestadorDAO.atualizar(editando.id, valores);
        message.success('Prestador atualizado com sucesso.');
      } else {
        await prestadorDAO.criar(valores);
        message.success('Prestador cadastrado com sucesso.');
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
    const servicos = await servicoDAO.listarPorPrestador(registro.id);
    if (servicos.length > 0) {
      message.warning(
        `Não é possível excluir: ${registro.nomeProfissional} possui ${servicos.length} serviço(s) vinculado(s). Exclua os serviços primeiro.`
      );
      return;
    }
    await prestadorDAO.excluir(registro.id);
    message.success('Prestador excluído.');
    await carregar();
  }

  const filtrados = prestadores.filter((p) =>
    `${p.nomeProfissional} ${p.tipoServico} ${p.cidade}`.toLowerCase().includes(busca.toLowerCase())
  );

  const colunas = [
    { title: 'Nome profissional', dataIndex: 'nomeProfissional', sorter: (a, b) => a.nomeProfissional.localeCompare(b.nomeProfissional) },
    { title: 'Tipo de serviço', dataIndex: 'tipoServico', responsive: ['md'] },
    { title: 'Cidade', dataIndex: 'cidade', responsive: ['md'] },
    { title: 'Local', dataIndex: 'localAtendimento', render: rotuloLocal, responsive: ['lg'] },
    {
      title: 'Plano',
      dataIndex: 'plano',
      render: (valor) => <Tag color={planoInfo(valor)?.cor}>{planoInfo(valor)?.label || valor}</Tag>,
    },
    {
      title: 'Ações',
      key: 'acoes',
      render: (_, registro) => (
        <Space>
          <Button icon={<EditOutlined />} onClick={() => abrirEdicao(registro)} aria-label={`Editar ${registro.nomeProfissional}`} />
          <Popconfirm
            title="Excluir prestador?"
            description="Esta ação não pode ser desfeita."
            okText="Excluir"
            cancelText="Cancelar"
            okButtonProps={{ danger: true }}
            onConfirm={() => excluir(registro)}
          >
            <Button danger icon={<DeleteOutlined />} aria-label={`Excluir ${registro.nomeProfissional}`} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <>
      <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 16 }} wrap>
        <Typography.Title level={3} style={{ margin: 0 }}>
          Prestadores
        </Typography.Title>
        <Space wrap>
          <Input.Search
            placeholder="Buscar por nome, tipo ou cidade"
            allowClear
            onChange={(e) => setBusca(e.target.value)}
            style={{ width: 260 }}
          />
          <Button type="primary" icon={<PlusOutlined />} onClick={abrirNovo}>
            Novo prestador
          </Button>
        </Space>
      </Space>

      <Table
        rowKey="id"
        columns={colunas}
        dataSource={filtrados}
        loading={carregando}
        pagination={{ pageSize: 8, hideOnSinglePage: true }}
        locale={{ emptyText: 'Nenhum prestador cadastrado.' }}
        scroll={{ x: true }}
      />

      <Modal
        title={editando ? 'Editar prestador' : 'Novo prestador'}
        open={aberto}
        onCancel={() => setAberto(false)}
        onOk={() => form.submit()}
        okText="Salvar"
        cancelText="Cancelar"
        confirmLoading={salvando}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={salvar} requiredMark="optional">
          <Form.Item
            label="Nome profissional"
            name="nomeProfissional"
            rules={[{ required: true, message: 'Campo obrigatório.' }, regraNome]}
          >
            <Input placeholder="Ex.: João Elétrico" />
          </Form.Item>

          <Form.Item label="Tipo de serviço" name="tipoServico" rules={[{ required: true, message: 'Campo obrigatório.' }]}>
            <Select
              placeholder="Selecione"
              options={TIPOS_SERVICO.map((t) => ({ value: t, label: t }))}
            />
          </Form.Item>

          <Form.Item label="Descrição" name="descricao">
            <Input.TextArea rows={3} placeholder="Descreva o seu trabalho" />
          </Form.Item>

          <Form.Item label="Local de atendimento" name="localAtendimento" rules={[{ required: true, message: 'Campo obrigatório.' }]}>
            <Select options={LOCAIS_ATENDIMENTO} />
          </Form.Item>

          <Form.Item label="Cidade" name="cidade" rules={[{ required: true, message: 'Campo obrigatório.' }]}>
            <Select
              placeholder="Selecione"
              options={CIDADES.map((c) => ({ value: c, label: c }))}
            />
          </Form.Item>

          <Form.Item label="Plano" name="plano" rules={[{ required: true, message: 'Campo obrigatório.' }]}>
            <Select options={PLANOS.map((p) => ({ value: p.value, label: p.label }))} />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
