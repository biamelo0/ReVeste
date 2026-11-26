package br.com.fatec.reveste.repository;

import br.com.fatec.reveste.model.ItemDoacao;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ItemDoacaoRepository extends JpaRepository<ItemDoacao, Long> {

    // O Spring Data JPA monta a query sozinho pelo nome do método (Derived Query Method)
    List<ItemDoacao> findByCategoriaIgnoreCase(String categoria);

    List<ItemDoacao> findByStatusIgnoreCase(String status);

    List<ItemDoacao> findByDoadorContainingIgnoreCase(String doador);
}
