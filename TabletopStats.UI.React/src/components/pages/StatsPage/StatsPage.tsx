import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useCallback, useMemo, useState } from "react";
import { SimpleTable, Theme, type ReactColumnDef } from "@simple-table/react";
import "@simple-table/react/styles.css";
import sessionLogService from "../../../services/sessionLogService";
import { defaultUser } from "../../../constants/hardcodedUser";
import { SessionLogParsed } from "../../../models/SessionLog";
import {
  formatDurationHoursMinutes,
  timeProvider,
} from "../../../utils/time";
import Footer from "./Footer";
import CreateSessionLogModal from "../../common/Modal/CreateSessionLogModal";
import StatsForm from "./StatsForm";

const ROWS_PER_PAGE = 10;
const headers: ReactColumnDef[] = [
  {
    accessor: "sessionId",
    label: "ID",
    width: 80,
    sortable: false,
    type: "string",
    hide: true,
  },
  {
    accessor: "sessionName",
    label: "Session Name",
    width: 200,
    sortable: true,
    type: "string",
  },
  {
    accessor: "rpgSystemName",
    label: "Rpg System",
    width: 120,
    sortable: true,
    type: "string",
  },
  {
    accessor: "description",
    label: "Description",
    width: 100,
    sortable: true,
    type: "string",
    hide: true,
  },
  {
    accessor: "gameMasterName",
    label: "Game Master",
    width: 150,
    sortable: true,
    type: "string",
  },
  {
    accessor: "playerNames",
    label: "Players",
    minWidth: 80,
    width: "1fr",
    sortable: false,
    type: "other",
  },
  {
    accessor: "parsedStartTime",
    label: "Date",
    width: 150,
    sortable: true,
    type: "date",
  },
  {
    accessor: "duration",
    label: "Duration [h]",
    width: 150,
    sortable: true,
    type: "string",
  },
];

const StatsPage = ({
  height = "300px",
  theme,
}: {
  height?: string | number;
  theme?: Theme;
}) => {
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(ROWS_PER_PAGE);
  const [showModal, onShowModal] = useState<boolean>(false);
  const [isModalExpanded, setIsModalExpanded] = useState(false);

  const { isPending, isError, error, data: table, refetch } = useQuery({
    queryKey: ["playerSessionLogs", pageNumber, pageSize],
    queryFn: () =>
      sessionLogService.fetchPlayerSessionLogs(
        pageNumber,
        pageSize,
        defaultUser
      ),
    placeholderData: keepPreviousData,
  });

  const parsedRows: SessionLogParsed[] = useMemo(() => {
    if (!table) return [];
    return table.data.sessionLogs.map((value) => {
      const startMs = timeProvider.parseUtc(value.startTime);
      const endMs = timeProvider.parseUtc(value.endTime);
      const parsedRow: SessionLogParsed = {
        sessionId: value.sessionId,
        sessionName: value.sessionName,
        description: value.description,
        parsedStartTime: timeProvider.formatLocalDateValue(value.startTime),
        parsedEndTime: timeProvider.formatLocalDateValue(value.endTime),
        duration: formatDurationHoursMinutes(endMs - startMs),
        playerNames: value.players.map((x) => x.name),
        gameMasterName: value.gameMaster?.name,
        rpgSystemName: value.rpgSystem.name,
      };
      return parsedRow;
    });
  }, [table]);

  
  const onPageChange = useCallback((pageIndex: number) => {
    setPageNumber(pageIndex);
    refetch();
  }, [setPageNumber, refetch, pageNumber]);

  const onCreateLogClick = () => {
    onShowModal(true);
  };

  const onCloseModal = () => {
    onShowModal(false);
    setIsModalExpanded(false);
  };

  if (isPending) {
    return <span>Loading...</span>;
  }

  if (isError) {
    return <span>Error: {error.message}</span>;
  }

  return (
    <>
      <SimpleTable
        columns={headers}
        enableColumnEditor={true}
        getRowId={({ row }) => row.sessionId}        
        selectableCells
        rows={parsedRows}
        rowsPerPage={pageSize}
        totalRowCount={table.data.totalCount}
        onPageChange={onPageChange}
        serverSidePagination
        enablePagination
        oddColumnBackground
        footerRenderer={(props) => (
          <Footer {...props} onCreateLogClick={onCreateLogClick} setPageNumber={setPageNumber}/>
        )}
      />
      {showModal && (
        <CreateSessionLogModal
          onCloseModal={onCloseModal}
          title="Create session log"
          isExpanded={isModalExpanded}
        >
          <StatsForm
            onExpandedChange={setIsModalExpanded}
            onClose={onCloseModal}
          />
        </CreateSessionLogModal>
      )}
    </>
  );
};

export default StatsPage;
