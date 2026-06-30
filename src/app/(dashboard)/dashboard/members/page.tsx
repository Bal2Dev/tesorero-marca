'use client';

import React, { useEffect, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Table, Thead, Tbody, Tr, Th, Td } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { MemberFormModal } from '@/components/members/MemberFormModal';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { OverdueBadge } from '@/components/members/OverdueBadge';

export default function MembersPage() {
  const [members, setMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [overdueMap, setOverdueMap] = useState<Record<string, any>>({});
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<any>(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [deletingMemberId, setDeletingMemberId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchMembers = () => {
    setLoading(true);
    const membersQuery = '/api/members?limit=1000';
    Promise.all([
      fetch(membersQuery).then(r => r.json()),
      fetch('/api/reports/overdue-consecutive?threshold=4').then(r => r.json())
    ]).then(([membersJson, overdueJson]) => {
      setMembers(membersJson.data || []);
      const map: Record<string, any> = {};
      for (const d of (overdueJson.data || [])) {
        map[d.memberId] = d;
      }
      setOverdueMap(map);
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  useEffect(() => { fetchMembers(); }, []);

  const handleAdd = () => { setEditingMember(null); setIsModalOpen(true); };
  const handleEdit = (member: any) => { setEditingMember(member); setIsModalOpen(true); };
  const handleDeleteClick = (id: string) => { setDeletingMemberId(id); setIsConfirmOpen(true); };

  const confirmDelete = async () => {
    if (!deletingMemberId) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/members/${deletingMemberId}`, { method: 'DELETE' });
      if (res.ok) fetchMembers(); else alert('Error al eliminar');
    } catch { alert('Error de red'); }
    finally { setIsDeleting(false); setIsConfirmOpen(false); setDeletingMemberId(null); }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Miembros</h1>
          <p className="text-foreground/70 mt-2">Gestión de miembros de la Logia</p>
        </div>
        <Button onClick={handleAdd}>+ Nuevo Miembro</Button>
      </div>

      <Card>
        {loading ? (
          <p className="text-center py-4 text-blue-muted">Cargando miembros...</p>
        ) : members.length === 0 ? (
          <p className="text-center py-4 text-blue-muted">No hay miembros registrados.</p>
        ) : (
          <Table>
            <Thead>
              <Tr>
                <Th>Nombre</Th>
                <Th>Email</Th>
                <Th>Teléfono</Th>
                <Th>Estado</Th>
                <Th>Fecha Ingreso</Th>
                <Th>Acciones</Th>
              </Tr>
            </Thead>
            <Tbody>
              {members.map(member => {
                const overdue = overdueMap[member.id];
                return (
                  <Tr key={member.id}>
                    <Td className="font-medium">
                      {member.lastName}, {member.firstName}
                      {overdue && (
                        <span className="ml-2">
                          <OverdueBadge
                            overdueStreak={overdue.overdueStreak}
                            missingPeriods={overdue.missingPeriods}
                            lastPayment={overdue.lastPayment}
                          />
                        </span>
                      )}
                    </Td>
                    <Td>{member.email || '-'}</Td>
                    <Td>{member.phone || '-'}</Td>
                    <Td>
                      <Badge variant={member.status === 'ACTIVE' ? 'success' : 'default'}>
                        {member.status}
                      </Badge>
                    </Td>
                    <Td>{new Date(member.joinDate).toLocaleDateString('es-AR')}</Td>
                    <Td>
                      <div className="flex justify-start gap-2">
                        <Button variant="ghost" className="text-sm px-2 py-1" onClick={() => handleEdit(member)}>Editar</Button>
                        <Button variant="ghost" className="text-sm px-2 py-1 text-red-600 hover:text-red-700 hover:bg-red-50" onClick={() => handleDeleteClick(member.id)}>Eliminar</Button>
                      </div>
                    </Td>
                  </Tr>
                );
              })}
            </Tbody>
          </Table>
        )}
      </Card>
      <MemberFormModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSuccess={fetchMembers} member={editingMember} />
      <ConfirmDialog isOpen={isConfirmOpen} title="Eliminar Miembro" message="¿Estás seguro que deseas eliminar este miembro? Esta acción no se puede deshacer." onConfirm={confirmDelete} onCancel={() => setIsConfirmOpen(false)} isLoading={isDeleting} />
    </div>
  );
}
