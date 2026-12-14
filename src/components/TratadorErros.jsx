import { useEffect } from 'react';
import { App } from 'antd';

// Mostra uma mensagem para qualquer erro nao tratado (ex.: backend fora do ar)
export default function TratadorErros() {
  const { message } = App.useApp();

  useEffect(() => {
    function aoFalhar(evento) {
      evento.preventDefault();
      message.error(evento.reason?.message || 'Ocorreu um erro inesperado.');
    }
    window.addEventListener('unhandledrejection', aoFalhar);
    return () => window.removeEventListener('unhandledrejection', aoFalhar);
  }, [message]);

  return null;
}
