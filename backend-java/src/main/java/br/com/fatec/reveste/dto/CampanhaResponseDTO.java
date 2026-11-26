package br.com.fatec.reveste.dto;

import br.com.fatec.reveste.model.Campanha;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;

@Schema(description = "Dados de retorno de uma Campanha Solidária")
public class CampanhaResponseDTO {

    private Long id;
    private String nome;
    private String organizador;
    private String local;
    private String descricao;
    private List<String> itensPrioritarios;
    private String periodo;
    private Integer arrecadado;
    private Integer meta;
    private Integer familiasAtendidas;
    private String status;
    private LocalDateTime dataCadastro;

    public CampanhaResponseDTO() {}

    public CampanhaResponseDTO(Campanha c) {
        this.id = c.getId();
        this.nome = c.getNome();
        this.organizador = c.getOrganizador();
        this.local = c.getLocal();
        this.descricao = c.getDescricao();
        if (c.getItensPrioritarios() != null && !c.getItensPrioritarios().isBlank()) {
            this.itensPrioritarios = Arrays.stream(c.getItensPrioritarios().split(","))
                    .map(String::trim)
                    .filter(s -> !s.isEmpty())
                    .toList();
        } else {
            this.itensPrioritarios = Collections.emptyList();
        }
        this.periodo = c.getPeriodo();
        this.arrecadado = c.getArrecadado();
        this.meta = c.getMeta();
        this.familiasAtendidas = c.getFamiliasAtendidas();
        this.status = c.getStatus();
        this.dataCadastro = c.getDataCadastro();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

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

    public List<String> getItensPrioritarios() {
        return itensPrioritarios;
    }

    public void setItensPrioritarios(List<String> itensPrioritarios) {
        this.itensPrioritarios = itensPrioritarios;
    }

    public String getPeriodo() {
        return periodo;
    }

    public void setPeriodo(String periodo) {
        this.periodo = periodo;
    }

    public Integer getArrecadado() {
        return arrecadado;
    }

    public void setArrecadado(Integer arrecadado) {
        this.arrecadado = arrecadado;
    }

    public Integer getMeta() {
        return meta;
    }

    public void setMeta(Integer meta) {
        this.meta = meta;
    }

    public Integer getFamiliasAtendidas() {
        return familiasAtendidas;
    }

    public void setFamiliasAtendidas(Integer familiasAtendidas) {
        this.familiasAtendidas = familiasAtendidas;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public LocalDateTime getDataCadastro() {
        return dataCadastro;
    }

    public void setDataCadastro(LocalDateTime dataCadastro) {
        this.dataCadastro = dataCadastro;
    }
}
