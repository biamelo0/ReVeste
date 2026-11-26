package br.com.fatec.reveste.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

@Schema(description = "Payload para criação ou atualização de uma Campanha Solidária")
public class CampanhaRequestDTO {

    @NotBlank(message = "O nome da campanha é obrigatório")
    @Size(min = 3, max = 150, message = "O nome deve ter entre 3 e 150 caracteres")
    @Schema(description = "Nome da campanha solidária", example = "Agasalho Solidário 2026")
    private String nome;

    @Schema(description = "Entidade ou grupo organizador", example = "Fundo Social de Solidariedade")
    private String organizador;

    @Schema(description = "Ponto principal de entrega ou cidade", example = "Praça dos Três Poderes, Centro · Itapetininga/SP")
    private String local;

    @NotBlank(message = "A descrição da campanha é obrigatória")
    @Schema(description = "Descrição detalhada do propósito da arrecadação",
            example = "Arrecadação emergencial de agasalhos e cobertores para famílias em vulnerabilidade.")
    private String descricao;

    @Schema(description = "Itens prioritários separados por vírgula", example = "Casacos de frio, Cobertores, Moletom")
    private String itensPrioritarios;

    @Schema(description = "Período de realização", example = "01 Jun – 30 Out 2026")
    private String periodo;

    @NotNull(message = "A meta de peças é obrigatória")
    @Positive(message = "A meta deve ser um número positivo")
    @Schema(description = "Meta total de peças a arrecadar", example = "2000")
    private Integer meta;

    @Schema(description = "Status inicial", example = "Ativa")
    private String status;

    public String getNome() {
        return nome;
    }

    public void setNome(String nome) {
        this.nome = nome;
    }

    public String getOrganizador() {
        return organizador;
    }

    public void setOrganizador(String organizador) {
        this.organizador = organizador;
    }

    public String getLocal() {
        return local;
    }

    public void setLocal(String local) {
        this.local = local;
    }

    public String getDescricao() {
        return descricao;
    }

    public void setDescricao(String descricao) {
        this.descricao = descricao;
    }

    public String getItensPrioritarios() {
        return itensPrioritarios;
    }

    public void setItensPrioritarios(String itensPrioritarios) {
        this.itensPrioritarios = itensPrioritarios;
    }

    public String getPeriodo() {
        return periodo;
    }

    public void setPeriodo(String periodo) {
        this.periodo = periodo;
    }

    public Integer getMeta() {
        return meta;
    }

    public void setMeta(Integer meta) {
        this.meta = meta;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
