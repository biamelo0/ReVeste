package br.com.fatec.reveste.service;

import br.com.fatec.reveste.dto.CampanhaRequestDTO;
import br.com.fatec.reveste.dto.CampanhaResponseDTO;
import br.com.fatec.reveste.exception.ResourceNotFoundException;
import br.com.fatec.reveste.model.Campanha;
import br.com.fatec.reveste.repository.CampanhaRepository;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class CampanhaService {

    private final CampanhaRepository repository;

    public CampanhaService(CampanhaRepository repository) {
        this.repository = repository;
    }

    @PostConstruct
    public void inicializarCampanhasPadrao() {
        if (repository.count() == 0) {
            Campanha c1 = new Campanha(
                    "Agasalho Solidário 2026",
                    "Fundo Social de Solidariedade",
                    "Praça dos Três Poderes, Centro · Itapetininga/SP",
                    "Arrecadação emergencial de agasalhos, cobertores e meias para famílias em vulnerabilidade durante o período de frentes frias.",
                    "Casacos de frio, Cobertores, Meias adultas e infantis, Moletom",
                    "01 Jun – 30 Out 2026",
                    2000
            );
            c1.setArrecadado(1420);
            c1.setFamiliasAtendidas(310);

            Campanha c2 = new Campanha(
                    "Volta às Aulas Circular",
                    "ONG Mãos Dadas & FATEC",
                    "Vila Rio Branco · Itapetininga/SP",
                    "Reaproveitamento de uniformes escolares, mochilas, agasalhos juvenis e calçados infantis para crianças da rede pública.",
                    "Camisetas de uniforme, Mochilas, Tênis infantil, Agasalhos escolares",
                    "15 Ago – 30 Nov 2026",
                    600
            );
            c2.setArrecadado(480);
            c2.setFamiliasAtendidas(145);

            Campanha c3 = new Campanha(
                    "Moda Consciente no Campus",
                    "FATEC Itapetininga",
                    "Hall Principal · FATEC Itapetininga",
                    "Mutirão universitário de troca e doação de peças casuais, jeans e livros para incentivar a economia circular entre estudantes.",
                    "Calças Jeans, Camisas e Camisetas, Jaquetas, Acessórios",
                    "01 Out – 15 Dez 2026",
                    500
            );
            c3.setArrecadado(315);
            c3.setFamiliasAtendidas(90);

            repository.saveAll(List.of(c1, c2, c3));
        }
    }

    @Transactional(readOnly = true)
    public List<CampanhaResponseDTO> listarTodas() {
        return repository.findAll()
                .stream()
                .map(CampanhaResponseDTO::new)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public CampanhaResponseDTO buscarPorId(Long id) {
        Campanha c = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Campanha", id));
        return new CampanhaResponseDTO(c);
    }

    @Transactional
    public CampanhaResponseDTO criar(CampanhaRequestDTO dto) {
        Campanha c = new Campanha(
                dto.getNome(),
                dto.getOrganizador() != null ? dto.getOrganizador() : "Instituição Parceira",
                dto.getLocal() != null ? dto.getLocal() : "Itapetininga/SP",
                dto.getDescricao(),
                dto.getItensPrioritarios(),
                dto.getPeriodo() != null ? dto.getPeriodo() : "Em andamento",
                dto.getMeta()
        );
        if (dto.getStatus() != null && !dto.getStatus().isBlank()) {
            c.setStatus(dto.getStatus());
        }
        Campanha salva = repository.save(c);
        return new CampanhaResponseDTO(salva);
    }

    @Transactional
    public CampanhaResponseDTO atualizar(Long id, CampanhaRequestDTO dto) {
        Campanha c = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Campanha", id));
        c.setNome(dto.getNome());
        if (dto.getOrganizador() != null) c.setOrganizador(dto.getOrganizador());
        if (dto.getLocal() != null) c.setLocal(dto.getLocal());
        c.setDescricao(dto.getDescricao());
        if (dto.getItensPrioritarios() != null) c.setItensPrioritarios(dto.getItensPrioritarios());
        if (dto.getPeriodo() != null) c.setPeriodo(dto.getPeriodo());
        if (dto.getMeta() != null) c.setMeta(dto.getMeta());
        if (dto.getStatus() != null) c.setStatus(dto.getStatus());

        Campanha atualizada = repository.save(c);
        return new CampanhaResponseDTO(atualizada);
    }

    @Transactional
    public void deletar(Long id) {
        if (!repository.existsById(id)) {
            throw new ResourceNotFoundException("Campanha", id);
        }
        repository.deleteById(id);
    }
}
