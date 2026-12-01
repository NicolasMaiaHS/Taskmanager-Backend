
import { createClient } from "@supabase/supabase-js";

export default async function handler(req, res) {
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");

    if (req.method === "OPTIONS") {
        return res.status(204).end();
    }

    if (req.method !== "POST") {
        return res.status(405).json({
            erro: "Método não permitido."
        });
    }

    try {
        const { email, senha } = req.body || {};

        if (!email || !senha) {
            return res.status(400).json({
                erro: "E-mail e senha são obrigatórios."
            });
        }

        const supabase = createClient(
            process.env.SUPABASE_URL,
            process.env.SUPABASE_ANON_KEY
        );

        const { data, error } =
            await supabase.auth.signInWithPassword({
                email,
                password: senha
            });

        if (error) {
            return res.status(401).json({
                erro: "E-mail ou senha inválidos."
            });
        }

        return res.status(200).json({
            mensagem: "Autenticação realizada com sucesso!",
            usuario: data.user.email,
            access_token: data.session.access_token,
            expira_em: data.session.expires_at
        });

    } catch (error) {
        console.error("Erro no login:", error);

        return res.status(500).json({
            erro: "Erro interno ao realizar autenticação."
        });
    }
}
