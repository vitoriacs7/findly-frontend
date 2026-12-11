import { useEffect, useState } from 'react';
import { App, Alert, Button, DatePicker, Descriptions, Form, Modal, Popconfirm, Select, Space, Table, Tag, TimePicker, Typography } from 'antd';
import { CheckOutlined, CloseCircleOutlined, DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { agendamentoDAO } from '../daos/AgendamentoDAO.js';
import { clienteDAO } from '../daos/ClienteDAO.js';
import { servicoDAO } from '../daos/ServicoDAO.js';
import { prestadorDAO } from '../daos/PrestadorDAO.js';
import { MODALIDADES, SITUACOES } from '../models/agendamento.js';
import { calcularValores } from '../utils/financeiro.js';
import { formatarMoeda } from '../utils/formatadores.js';

const situacaoInfo = (v) => SITUACOES.find((s) => s.value === v);
const rotuloModalidade = (v) => MODALIDADES.find((m) => m.value === v)?.label || v;
const juntar = (data, hora) => dayjs(`${data}T${hora}`);

export default function Agendamentos() {
  const { message, modal } = App.useApp();
  const [form] = Form.useForm();
  const [agendamentos, setAgendamentos] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [servicos, setServicos] = useState([]);
  const [prestadores, setPrestadores] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [aberto, setAberto] = useState(false);
  const [editando, setEditando] = useState(null);
  const [filtroSituacao, setFiltroSituacao] = useState(null);

  const servicoSelecionado = Form.useWatch('servicoId', form);

  async function carregar() {
    setCarregando(true);
    const [a, c, s, p] = await Promise.all([
      agendamentoDAO.listar(),
      clienteDAO.listar(),
      servicoDAO.listar(),
      prestadorDAO.listar(),
    ]);
    setAgendamentos(a);
    setClientes(c);
    setServicos(s);
    setPrestadores(p);
    setCarregando(false);
  }

  useEffect(() => {
    carregar();
  }, []);

  // ---- Relacionamentos (junção pelos ids) ----
  const clienteDe = (a) => clientes.find((c) => c.id === a.clienteId);
  const servicoDe = (a) => servicos.find((s) => s.id === a.servicoId);
  const prestadorDeServico = (s) => prestadores.find((p) => p.id === s?.prestadorId);

  // Modalidades possíveis dependem do local de atendimento do prestador
  const servico = servicos.find((s) => s.id === servicoSelecionado);
  const prestador = prestadorDeServico(servico);
  const modalidadesPermitidas = !prestador
    ? MODALIDADES
    : prestador.localAtendimento === 'AMBOS'
    ? MODALIDADES
    : MODALIDADES.filter((m) => m.value === prestador.localAtendimento);

  useEffect(() => {
    // Se o prestador atende em uma só modalidade, ela é aplicada automaticamente
    if (aberto && modalidadesPermitidas.length === 1) {
      form.setFieldValue('modalidade', modalidadesPermitidas[0].value);
    }
  }, [servicoSelecionado, aberto]); // eslint-disable-line

  function abrirNovo() {
    setEditando(null);
    form.resetFields();
    form.setFieldsValue({ situacao: 'CONFIRMADO' });
    setAberto(true);
  }

  function abrirEdicao(a) {
    setEditando(a);
    form.setFieldsValue({
      clienteId: a.clienteId,
      servicoId: a.servicoId,
      modalidade: a.modalidade,
      situacao: a.situacao,
      data: dayjs(a.data),
      hora: dayjs(`2000-01-01T${a.hora}`),
    });
    setAberto(true);
  }

  async function salvar(valores) {
    const data = valores.data.format('YYYY-MM-DD');
    const hora = valores.hora.format('HH:mm');
    const servicoEscolhido = servicos.find((s) => s.id === valores.servicoId);
    const donoDoServico = servicoEscolhido?.prestadorId;

    // Regra: o prestador não pode ter dois agendamentos confirmados no mesmo horário
    const conflito = agendamentos.some(
      (a) =>
        a.id !== editando?.id &&
        a.situacao === 'CONFIRMADO' &&
        valores.situacao === 'CONFIRMADO' &&
        a.data === data &&
        a.hora === hora &&
        servicos.find((s) => s.id === a.servicoId)?.prestadorId === donoDoServico
    );
    if (conflito) {
      form.setFields([{ name: 'hora', errors: ['Este prestador já possui um agendamento neste horário.'] }]);
      return;
    }

    setSalvando(true);
    const dados = {
      clienteId: valores.clienteId,
      servicoId: valores.servicoId,
      modalidade: valores.modalidade,
      situacao: valores.situacao,
      data,
      hora,
      ...calcularValores(servicoEscolhido.valor), // valor, comissão de 10% e líquido
    };
    try {
      if (editando) {
        await agendamentoDAO.atualizar(editando.id, dados);
        message.success('Agendamento atualizado com sucesso.');
      } else {
        await agendamentoDAO.criar(dados);
        message.success('Agendamento criado com sucesso.');
      }
      setAberto(false);
      await carregar();
    } catch (erro) {
      message.error(erro.message || 'Não foi possível salvar.');
    } finally {
      setSalvando(false);
    }
  }

  async function mudarSituacao(a, situacao, textoSucesso) {
    await agendamentoDAO.atualizar(a.id, { situacao });
    message.success(textoSucesso);
    await carregar();
  }

  // Regra de cancelamento: 24h ou mais de antecedência = reembolso integral
  function confirmarCancelamento(a) {
    const horas = juntar(a.data, a.hora).diff(dayjs(), 'hour', true);
    modal.confirm({
      title: 'Cancelar agendamento?',
      content:
        horas >= 24
          ? 'Faltam 24 horas ou mais: o cliente terá reembolso integral.'
          : 'Faltam menos de 24 horas: não há reembolso.',
      okText: 'Cancelar agendamento',
      cancelText: 'Manter agendamento',
      okButtonProps: { danger: true },
      onOk: () => mudarSituacao(a, 'CANCELADO', 'Agendamento cancelado.'),
    });
  }

  async function excluir(a) {
    await agendamentoDAO.excluir(a.id);
    message.success('Agendamento excluído.');
    await carregar();
  }

  const filtrados = agendamentos
    .filter((a) => filtroSituacao == null || a.situacao === filtroSituacao)
    .sort((x, y) => juntar(y.data, y.hora).valueOf() - juntar(x.data, x.hora).valueOf());

  const colunas = [
    { title: 'Cliente', render: (_, a) => clienteDe(a)?.nome || '(cliente removido)' },
    { title: 'Serviço', render: (_, a) => servicoDe(a)?.nome || '(serviço removido)' },
    { title: 'Prestador', render: (_, a) => prestadorDeServico(servicoDe(a))?.nomeProfissional || '—', responsive: ['lg'] },
    { title: 'Data e hora', render: (_, a) => juntar(a.data, a.hora).format('DD/MM/YYYY [às] HH:mm') },
    { title: 'Modalidade', dataIndex: 'modalidade', render: rotuloModalidade, responsive: ['xl'] },
    { title: 'Valor', dataIndex: 'valorServico', render: formatarMoeda, responsive: ['md'] },
    { title: 'Situação', dataIndex: 'situacao', render: (v) => <Tag color={situacaoInfo(v)?.cor}>{situacaoInfo(v)?.label}</Tag> },
    {
      title: 'Ações',
      key: 'acoes',
      render: (_, a) => (
        <Space wrap>
          {a.situacao === 'CONFIRMADO' && (
            <>
              <Popconfirm
                title="Marcar como concluído?"
                okText="Concluir"
                cancelText="Voltar"
                onConfirm={() => mudarSituacao(a, 'CONCLUIDO', 'Atendimento concluído.')}
              >
                <Button icon={<CheckOutlined />} aria-label="Concluir atendimento" />
              </Popconfirm>
              <Button icon={<EditOutlined />} onClick={() => abrirEdicao(a)} aria-label="Editar agendamento" />
              <Button danger icon={<CloseCircleOutlined />} onClick={() => confirmarCancelamento(a)} aria-label="Cancelar agendamento" />
            </>
          )}
          <Popconfirm
            title="Excluir agendamento?"
            description="Esta ação não pode ser desfeita."
            okText="Excluir"
            cancelText="Cancelar"
            okButtonProps={{ danger: true }}
            onConfirm={() => excluir(a)}
          >
            <Button danger icon={<DeleteOutlined />} aria-label="Excluir agendamento" />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const faltaCadastro = clientes.length === 0 || servicos.length === 0;
  const previa = servico ? calcularValores(servico.valor) : null;

  return (
    <>
      <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 16 }} wrap>
        <Typography.Title level={3} style={{ margin: 0 }}>Agendamentos</Typography.Title>
        <Space wrap>
          <Select
            allowClear
            placeholder="Filtrar por situação"
            style={{ width: 200 }}
            value={filtroSituacao}
            onChange={(v) => setFiltroSituacao(v ?? null)}
            options={SITUACOES.map((s) => ({ value: s.value, label: s.label }))}
          />
          <Button type="primary" icon={<PlusOutlined />} onClick={abrirNovo} disabled={faltaCadastro}>
            Novo agendamento
          </Button>
        </Space>
      </Space>

      {faltaCadastro && !carregando && (
        <Alert type="warning" showIcon style={{ marginBottom: 16 }} message="Cadastre ao menos um cliente e um serviço antes de criar agendamentos." />
      )}

      <Table
        rowKey="id"
        columns={colunas}
        dataSource={filtrados}
        loading={carregando}
        pagination={{ pageSize: 8, hideOnSinglePage: true }}
        locale={{ emptyText: 'Nenhum agendamento encontrado.' }}
        scroll={{ x: true }}
      />

      <Modal
        title={editando ? 'Editar agendamento' : 'Novo agendamento'}
        open={aberto}
        onCancel={() => setAberto(false)}
        onOk={() => form.submit()}
        okText="Salvar"
        cancelText="Cancelar"
        confirmLoading={salvando}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={salvar} requiredMark="optional">
          <Form.Item label="Cliente" name="clienteId" rules={[{ required: true, message: 'Campo obrigatório.' }]}>
            <Select placeholder="Selecione o cliente" options={clientes.map((c) => ({ value: c.id, label: c.nome }))} />
          </Form.Item>

          <Form.Item label="Serviço" name="servicoId" rules={[{ required: true, message: 'Campo obrigatório.' }]}>
            <Select
              placeholder="Selecione o serviço"
              options={servicos.map((s) => ({
                value: s.id,
                label: `${s.nome} — ${prestadorDeServico(s)?.nomeProfissional || 'sem prestador'} (${formatarMoeda(s.valor)})`,
              }))}
            />
          </Form.Item>

          <Form.Item label="Modalidade" name="modalidade" rules={[{ required: true, message: 'Campo obrigatório.' }]}>
            <Select placeholder="Selecione" options={modalidadesPermitidas} />
          </Form.Item>

          <Space style={{ width: '100%' }} align="start" wrap>
            <Form.Item label="Data" name="data" rules={[{ required: true, message: 'Campo obrigatório.' }]}>
              <DatePicker format="DD/MM/YYYY" placeholder="dd/mm/aaaa" disabledDate={(d) => d && d.isBefore(dayjs(), 'day')} />
            </Form.Item>

            <Form.Item
              label="Hora"
              name="hora"
              dependencies={['data']}
              rules={[
                { required: true, message: 'Campo obrigatório.' },
                ({ getFieldValue }) => ({
                  validator(_, hora) {
                    const data = getFieldValue('data');
                    if (!data || !hora) return Promise.resolve();
                    const momento = data.hour(hora.hour()).minute(hora.minute()).second(0);
                    return momento.isAfter(dayjs())
                      ? Promise.resolve()
                      : Promise.reject(new Error('O horário deve ser posterior ao momento atual.'));
                  },
                }),
              ]}
            >
              <TimePicker format="HH:mm" minuteStep={15} showNow={false} needConfirm={false} placeholder="hh:mm" />
            </Form.Item>
          </Space>

          {editando && (
            <Form.Item label="Situação" name="situacao">
              <Select options={SITUACOES.map((s) => ({ value: s.value, label: s.label }))} />
            </Form.Item>
          )}
          {!editando && <Form.Item name="situacao" hidden><input /></Form.Item>}

          {previa && (
            <Descriptions size="small" column={1} bordered title="Resumo financeiro">
              <Descriptions.Item label="Valor do serviço">{formatarMoeda(previa.valorServico)}</Descriptions.Item>
              <Descriptions.Item label="Comissão da plataforma (10%)">{formatarMoeda(previa.comissao)}</Descriptions.Item>
              <Descriptions.Item label="Líquido do prestador">{formatarMoeda(previa.valorLiquido)}</Descriptions.Item>
            </Descriptions>
          )}
        </Form>
      </Modal>
    </>
  );
}
