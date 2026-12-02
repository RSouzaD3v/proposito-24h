"use client";
import S3Uploader from "@/components/S3Uploader";
import S3AudioUploader from "@/components/S3UploaderAudio";
import { BackButton } from "@/components/ui/back-button";
import { Button } from "@/components/ui/button";
import { ButtonSpinner, LoadingState } from "@/components/ui/loading-state";
import { ApiClientError, apiClient, errorMessage } from "@/lib/api/client";
import { useEffect, useState } from "react";
import { ALL_DAY, TimeWindowField, timeWindowError, timeWindowFrom, timeWindowPayload, type TimeWindowValue } from "@/components/writer/TimeWindowField";

const WINDOW_ERROR_CODES = ["INVALID_TIME_WINDOW", "DEVOTIONAL_TIME_CONFLICT"];



export default function DevotionalEditPage({ params }: { params: Promise<{ devotionalId: string }> }) {
    const [form, setForm] = useState({
        title: "",
        content: "",
        verse: "",
        imageUrl: "",
        audioUrl: "",
        referenceDay: 1,
        date: new Date().toISOString().split("T")[0], // Formato YYYY-MM-DD
    });
    const [loading, setLoading] = useState(false);
    const [loadingData, setLoadingData] = useState(false);
    const [success, setSuccess] = useState(false);
    const [timeWindow, setTimeWindow] = useState<TimeWindowValue>(ALL_DAY);
    const [windowError, setWindowError] = useState<string | null>(null);
    const [submitError, setSubmitError] = useState<string | null>(null);

    function changeTimeWindow(value: TimeWindowValue) {
        setTimeWindow(value);
        setWindowError(null);
    }

    useEffect(() => {
        const fetchDevotional = async () => {
            setLoadingData(true);
            const { devotionalId } = await params;
            const response = await fetch(`/api/v1/writer/daily/devotional/${devotionalId}`);
            if (!response.ok) {
                throw new Error("Failed to fetch devotional");
            }
            const data = { devotional: await response.json() };
            setForm({
                title: data.devotional.title,
                content: data.devotional.content,
                verse: data.devotional.verse,
                imageUrl: data.devotional.imageUrl || "",
                audioUrl: data.devotional.audioUrl || "",
                referenceDay: data.devotional.referenceDay || 1,
                date: new Date(data.devotional.createdAt).toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" }),
            });
            setTimeWindow(timeWindowFrom(data.devotional));
            setLoadingData(false);
        };
        fetchDevotional();
    }, [params]);

    function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
        setForm({ ...form, [e.target.name]: e.target.value });
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setSuccess(false);
        setSubmitError(null);
        const invalid = timeWindowError(timeWindow);
        setWindowError(invalid);
        if (invalid) return;
        setLoading(true);

        try {
            const { devotionalId } = await params;
            await apiClient("PUT", `/writer/daily/devotional/${devotionalId}`, { ...form, ...timeWindowPayload(timeWindow) });
            setSuccess(true);
        } catch (error) {
            if (error instanceof ApiClientError && error.code && WINDOW_ERROR_CODES.includes(error.code)) {
                setWindowError(error.message);
            } else {
                setSubmitError(errorMessage(error, "Não foi possível salvar o devocional."));
            }
        } finally {
            setLoading(false);
        }
    }

    if (loadingData) {
        return <LoadingState variant="full" label="Carregando dados..." />;
    }

    return (
        <div className="max-w-xl mx-auto mt-10 bg-white shadow-lg rounded-lg p-8">
            <BackButton href="/writer/daily/devotional" className="mb-6" />
            <h1 className="text-2xl font-bold mb-6 text-center">Editar Devocional</h1>
            <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                    <label className="block text-sm font-medium mb-1" htmlFor="nameAuthor">
                        Título
                    </label>
                    <input
                        type="text"
                        id="title"
                        name="title"
                        value={form.title}
                        onChange={handleChange}
                        required
                        className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
                        placeholder="Título do Devocional"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1" htmlFor="content">
                        Conteúdo
                    </label>
                    <textarea
                        id="content"
                        name="content"
                        value={form.content}
                        onChange={handleChange}
                        required
                        rows={4}
                        className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
                        placeholder="Digite a citação"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1" htmlFor="verse">
                        Versículo
                    </label>
                    <input
                        type="text"
                        id="verse"
                        name="verse"
                        value={form.verse}
                        onChange={handleChange}
                        required
                        className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
                        placeholder="Ex: João 3:16"
                    />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1" htmlFor="verse">Dia referência</label>
                  <input
                    type="number"
                    id="referenceDay"
                    name="referenceDay"
                    min={0}
                    value={form.referenceDay}
                    onChange={handleChange}
                    required
                    className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
                    placeholder="1"
                  />
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1" htmlFor="date">
                        Data
                    </label>
                    <input
                        type="date"
                        id="date"
                        name="date"
                        value={form.date}
                        onChange={handleChange}
                        required
                        className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
                    />
                </div>
                <TimeWindowField value={timeWindow} onChange={changeTimeWindow} error={windowError} />
                                <div>
                    <label className="block text-sm font-medium mb-1" htmlFor="imageUrl">
                        Escolher imagem (opcional)
                    </label>
                    <select
                        className="w-52 mb-2"
                        name="image"
                        id="image"
                        value={form.imageUrl}
                        onChange={e => setForm({ ...form, imageUrl: `/background-images/${e.target.value}` })}
                    >
                        <option value="">Selecione uma imagem</option>
                        {Array(30).fill(0).map((_, i) => (
                            <option key={i} value={`${i + 1}.webp`}>
                                {`${i + 1}.webp`}
                            </option>
                        ))}
                    </select>
                    {form.imageUrl && (
                        <img
                            src={form.imageUrl}
                            alt="Imagem selecionada"
                            className="mt-2 rounded shadow w-40 h-40 object-cover"
                        />
                    )}
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1" htmlFor="imageUrl">
                        Imagem
                    </label>
                    <S3Uploader folder="devotional" onUploaded={(file) => setForm({ ...form, imageUrl: file.publicUrl })} />
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1" htmlFor="audioUrl">
                        Áudio (opcional)
                    </label>
                    <S3AudioUploader folder="audios" onUploaded={(file) => setForm({ ...form, audioUrl: file.publicUrl })} />
                </div>
                <Button
                    type="submit"
                    disabled={loading}
                    variant="glass-primary"
                    className="w-full rounded-full"
                >
                    {loading && <ButtonSpinner />}
                    {loading ? "Salvando..." : "Salvar Devocional"}
                </Button>
                {submitError && (
                    <div role="alert" className="text-red-600 text-center font-medium mt-2">
                        {submitError}
                    </div>
                )}
                {success && (
                    <div className="text-green-600 text-center font-medium mt-2">
                        Devocional salvo com sucesso!
                    </div>
                )}
            </form>
        </div>
    );
}